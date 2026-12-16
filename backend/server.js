const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const crypto = require("crypto");

const app = express();
const DB_FILE = path.join(__dirname, "db.json");

// --- Multer storage for photo uploads ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "uploads")),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s/g, "_")),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB max

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/login.html"));
});

// --- DB Helpers ---
const DEFAULT_DB = {
  properties: [
    { id:1, address:"Masoro, Gasabo District, Kigali", neighborhood:"Masoro", type:"Apartment", rent:150000, bedrooms:2, bathrooms:1, features:["Living Room","Bathroom","Kitchen","Parking"], description:"Modern 2-bedroom apartment in the quiet neighborhood of Masoro. Includes a spacious living room, bathroom, and kitchen. Close to main road and public transport.", phone:"0781825793", status:"available", photos:[] },
    { id:2, address:"Kanombe, Kicukiro District, Kigali", neighborhood:"Kanombe", type:"House", rent:250000, bedrooms:3, bathrooms:2, features:["Living Room","2 Bathrooms","Kitchen","Garden","Parking"], description:"Spacious 3-bedroom house in Kanombe near the airport. Features a large living room, 2 bathrooms, modern kitchen, and a garden. Perfect for families.", phone:"0781825793", status:"available", photos:[] },
    { id:3, address:"Kibagabaga, Gasabo District, Kigali", neighborhood:"Kibagabaga", type:"Apartment", rent:180000, bedrooms:2, bathrooms:1, features:["Living Room","Bathroom","Kitchen","Security"], description:"Beautiful 2-bedroom apartment in Kibagabaga. Located in a secure compound with 24/7 security. Close to Kibagabaga Hospital and shopping centers.", phone:"0781825793", status:"available", photos:[] },
    { id:4, address:"Kabuga, Gasabo District, Kigali", neighborhood:"Kabuga", type:"Salon", rent:120000, bedrooms:0, bathrooms:1, features:["Open Space","Bathroom","Storage Room","Electricity","Water"], description:"Commercial salon space in Kabuga market area. Ideal for a hair salon, boutique, or small business. High foot traffic area with electricity and water.", phone:"0781825793", status:"available", photos:[] },
    { id:5, address:"Kanombe, Kicukiro District, Kigali", neighborhood:"Kanombe", type:"Studio", rent:80000, bedrooms:1, bathrooms:1, features:["Self-Contained","Bathroom","Kitchenette","Electricity","Water"], description:"Affordable self-contained studio in Kanombe. Perfect for a single person or young couple. Includes bathroom, kitchenette, electricity and water.", phone:"0781825793", status:"available", photos:[] },
    { id:6, address:"Remera, Gasabo District, Kigali", neighborhood:"Remera", type:"Apartment", rent:200000, bedrooms:3, bathrooms:2, features:["Living Room","2 Bathrooms","Kitchen","Balcony","Parking"], description:"Elegant 3-bedroom apartment in Remera near Kigali International Airport. Features a balcony with city views, modern kitchen, and secure parking.", phone:"0781825793", status:"available", photos:[] },
    { id:7, address:"Nyamirambo, Nyarugenge District, Kigali", neighborhood:"Nyamirambo", type:"House", rent:130000, bedrooms:2, bathrooms:1, features:["Living Room","Bathroom","Kitchen","Compound"], description:"Cozy 2-bedroom house in the vibrant Nyamirambo neighborhood. Close to restaurants, shops, and public transport. Has a private compound.", phone:"0781825793", status:"available", photos:[] },
    { id:8, address:"Kacyiru, Gasabo District, Kigali", neighborhood:"Kacyiru", type:"Apartment", rent:300000, bedrooms:3, bathrooms:2, features:["Living Room","2 Bathrooms","Kitchen","Parking","Generator","Security"], description:"Luxury 3-bedroom apartment in Kacyiru, the diplomatic zone of Kigali. Close to government offices and embassies. 24/7 security and backup generator.", phone:"0781825793", status:"available", photos:[] },
  ],
  tenants: [],
  payments: [],
  maintenance: [],
  users: [],
};

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2));
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
  const data = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  // ensure all collections exist
  data.maintenance = data.maintenance || [];
  data.users = data.users || [];
  if (!data.properties || data.properties.length === 0) {
    data.properties = DEFAULT_DB.properties;
  }
  return data;
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// ─────────────────────────────────────────
// AUTH HELPERS (fix DEF-004): token-based sessions + role check
// ─────────────────────────────────────────
const ADMIN_USER = process.env.ADMIN_USER;
const ADMIN_PASS = process.env.ADMIN_PASS;
if (!ADMIN_USER || !ADMIN_PASS) {
  throw new Error("Set ADMIN_USER and ADMIN_PASS environment variables before starting the server.");
}
const ADMIN_HASH = bcrypt.hashSync(ADMIN_PASS, 12);
const sessions = new Map(); // token -> { role, name }  (in memory: cleared on restart)

function issueToken(role, name) {
  const token = crypto.randomBytes(24).toString("hex");
  sessions.set(token, { role, name });
  return token;
}

function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const session = sessions.get(token);
  if (!session) return res.status(401).json({ error: "Authentication required." });
  if (session.role !== "admin") return res.status(403).json({ error: "Admin access required." });
  req.session = session;
  next();
}

function nextId(arr) {
  return arr.length > 0 ? Math.max(...arr.map((x) => x.id)) + 1 : 1;
}

// ─────────────────────────────────────────
// FR-AUTH-01 & FR-AUTH-02: User Registration & Login with bcrypt + RBAC
// ─────────────────────────────────────────
app.post("/api/auth/register", async (req, res) => {
  const { name, email, phone, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: "Name, email and password required." });
  const db = readDB();
  if (db.users.find((u) => u.email === email)) return res.status(409).json({ error: "Email already registered." });
  const hashed = await bcrypt.hash(password, 12); // NFR-SEC-01: bcrypt cost factor 12
  const user = { id: nextId(db.users), name, email, phone: phone || "", password: hashed, role: "tenant", createdAt: new Date().toISOString() };
  db.users.push(user);
  writeDB(db);
  const { password: _, ...safe } = user;
  res.status(201).json(safe);
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password required." });
  const db = readDB();
  const user = db.users.find((u) => u.email === email);
  if (!user) return res.status(401).json({ error: "Invalid credentials." });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ error: "Invalid credentials." });
  const { password: _, ...safe } = user;
  res.json({ ...safe, token: issueToken(user.role, user.name) });
});

// Admin login (replaces hardcoded check in the React file)
app.post("/api/auth/admin-login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: "Username and password required." });
  const ok = username === ADMIN_USER && (await bcrypt.compare(password, ADMIN_HASH));
  if (!ok) return res.status(401).json({ error: "Invalid credentials." });
  res.json({ username, role: "admin", token: issueToken("admin", username) });
});

// FR-AUTH-03: Password Reset (simulated — stores reset token)
app.post("/api/auth/reset-request", (req, res) => {
  const { email } = req.body;
  const db = readDB();
  const user = db.users.find((u) => u.email === email);
  if (!user) return res.status(404).json({ error: "Email not found." });
  const token = Math.random().toString(36).slice(2, 10).toUpperCase();
  user.resetToken = token;
  user.resetExpiry = Date.now() + 3600000; // 1 hour
  writeDB(db);
  // In production this would send SMS/Email via Twilio/SendGrid
  res.json({ message: "Reset token generated.", token }); // token shown for demo
});

app.post("/api/auth/reset-password", async (req, res) => {
  const { email, token, newPassword } = req.body;
  const db = readDB();
  const user = db.users.find((u) => u.email === email);
  if (!user || user.resetToken !== token || Date.now() > user.resetExpiry)
    return res.status(400).json({ error: "Invalid or expired token." });
  user.password = await bcrypt.hash(newPassword, 12);
  delete user.resetToken;
  delete user.resetExpiry;
  writeDB(db);
  res.json({ message: "Password reset successful." });
});

// ─────────────────────────────────────────
// FR-PROP-01 & FR-PROP-02: Properties CRUD
// ─────────────────────────────────────────
app.get("/api/properties", (req, res) => res.json(readDB().properties));

app.post("/api/properties", requireAdmin, (req, res) => {
  const db = readDB();
  const property = { id: nextId(db.properties), ...req.body, status: "available", photos: [] };
  db.properties.push(property);
  writeDB(db);
  res.status(201).json(property);
});

app.put("/api/properties/:id", requireAdmin, (req, res) => {
  const db = readDB();
  const idx = db.properties.findIndex((p) => p.id === +req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  db.properties[idx] = { ...db.properties[idx], ...req.body };
  writeDB(db);
  res.json(db.properties[idx]);
});

app.delete("/api/properties/:id", requireAdmin, (req, res) => {
  const db = readDB();
  db.properties = db.properties.filter((p) => p.id !== +req.params.id);
  writeDB(db);
  res.json({ success: true });
});

// FR-PROP-03: Upload photos for a property
app.post("/api/properties/:id/photos", requireAdmin, upload.array("photos", 10), (req, res) => {
  const db = readDB();
  const idx = db.properties.findIndex((p) => p.id === +req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Property not found" });
  const urls = req.files.map((f) => `/uploads/${f.filename}`);
  db.properties[idx].photos = [...(db.properties[idx].photos || []), ...urls];
  writeDB(db);
  res.json({ photos: db.properties[idx].photos });
});

// ─────────────────────────────────────────
// FR-TEN-01: Tenants
// ─────────────────────────────────────────
app.get("/api/tenants", requireAdmin, (req, res) => res.json(readDB().tenants));

app.post("/api/tenants", requireAdmin, (req, res) => {
  const db = readDB();
  const { name, propertyId, leaseStart, leaseEnd } = req.body;
  if (!name || !propertyId) return res.status(400).json({ error: "Name and property are required." });
  if (leaseStart && leaseEnd && new Date(leaseEnd) <= new Date(leaseStart))
    return res.status(400).json({ error: "End date must be after start date." });
  const prop = db.properties.find((p) => p.id === +propertyId);
  if (!prop) return res.status(404).json({ error: "Property not found." });
  if (prop.status !== "available") return res.status(409).json({ error: "Property is not available." });
  const tenant = { id: nextId(db.tenants), ...req.body };
  db.tenants.push(tenant);
  const pidx = db.properties.findIndex((p) => p.id === +req.body.propertyId);
  if (pidx !== -1) db.properties[pidx].status = "rented";
  writeDB(db);
  res.status(201).json(tenant);
});

app.delete("/api/tenants/:id", requireAdmin, (req, res) => {
  const db = readDB();
  const tenant = db.tenants.find((t) => t.id === +req.params.id);
  if (tenant) {
    const pidx = db.properties.findIndex((p) => p.id === +tenant.propertyId);
    if (pidx !== -1) db.properties[pidx].status = "available";
  }
  db.tenants = db.tenants.filter((t) => t.id !== +req.params.id);
  writeDB(db);
  res.json({ success: true });
});

// ─────────────────────────────────────────
// FR-LES-02: Lease expiry alerts (30 days)
// ─────────────────────────────────────────
app.get("/api/lease-alerts", requireAdmin, (req, res) => {
  const db = readDB();
  const today = new Date();
  const in30 = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  const alerts = db.tenants
    .filter((t) => {
      if (!t.leaseEnd) return false;
      const end = new Date(t.leaseEnd);
      return end >= today && end <= in30;
    })
    .map((t) => {
      const prop = db.properties.find((p) => p.id === +t.propertyId);
      const daysLeft = Math.ceil((new Date(t.leaseEnd) - today) / (1000 * 60 * 60 * 24));
      return { tenantId: t.id, tenantName: t.name, property: prop?.address || "—", leaseEnd: t.leaseEnd, daysLeft };
    });
  res.json(alerts);
});

// ─────────────────────────────────────────
// FR-PAY-01: Payments
// ─────────────────────────────────────────
app.get("/api/payments", requireAdmin, (req, res) => res.json(readDB().payments));

app.post("/api/payments", requireAdmin, (req, res) => {
  const db = readDB();
  const amount = Number(req.body.amount);
  if (!req.body.tenantId) return res.status(400).json({ error: "Tenant is required." });
  if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ error: "Amount must be a positive number." });
  if (!db.tenants.find((t) => t.id === +req.body.tenantId)) return res.status(404).json({ error: "Tenant not found." });
  const payment = { id: nextId(db.payments), ...req.body, amount, date: new Date().toISOString().split("T")[0] };
  db.payments.push(payment);
  writeDB(db);
  res.status(201).json(payment);
});

app.delete("/api/payments/:id", requireAdmin, (req, res) => {
  const db = readDB();
  db.payments = db.payments.filter((p) => p.id !== +req.params.id);
  writeDB(db);
  res.json({ success: true });
});

// ─────────────────────────────────────────
// FR-MNT-01 & FR-MNT-02: Maintenance Tickets
// ─────────────────────────────────────────
app.get("/api/maintenance", requireAdmin, (req, res) => res.json(readDB().maintenance));

app.post("/api/maintenance", upload.array("photos", 5), (req, res) => {
  const db = readDB();
  const photos = (req.files || []).map((f) => `/uploads/${f.filename}`);
  if (!req.body.title || !req.body.description)
    return res.status(400).json({ error: "Title and description are required." });
  const ticket = {
    id: nextId(db.maintenance),
    tenantName: req.body.tenantName || "",
    propertyAddress: req.body.propertyAddress || "",
    tenantId: req.body.tenantId || null,
    propertyId: req.body.propertyId || null,
    title: req.body.title,
    description: req.body.description,
    priority: req.body.priority || "medium",
    status: "pending",
    photos,
    assignedTo: null,
    createdAt: new Date().toISOString().split("T")[0],
    updatedAt: new Date().toISOString().split("T")[0],
  };
  db.maintenance.push(ticket);
  writeDB(db);
  res.status(201).json(ticket);
});

// FR-MNT-02: Update ticket status & assign contractor
app.put("/api/maintenance/:id", requireAdmin, (req, res) => {
  const db = readDB();
  const idx = db.maintenance.findIndex((m) => m.id === +req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Ticket not found" });
  db.maintenance[idx] = {
    ...db.maintenance[idx],
    ...req.body,
    updatedAt: new Date().toISOString().split("T")[0],
  };
  writeDB(db);
  res.json(db.maintenance[idx]);
});

app.delete("/api/maintenance/:id", requireAdmin, (req, res) => {
  const db = readDB();
  db.maintenance = db.maintenance.filter((m) => m.id !== +req.params.id);
  writeDB(db);
  res.json({ success: true });
});

// ─────────────────────────────────────────
// Dashboard Stats
// ─────────────────────────────────────────
app.get("/api/stats", (req, res) => {
  const db = readDB();
  const totalRevenue = db.payments.reduce((s, p) => s + +p.amount, 0);
  const today = new Date();
  const in30 = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  const expiringLeases = db.tenants.filter((t) => {
    if (!t.leaseEnd) return false;
    const end = new Date(t.leaseEnd);
    return end >= today && end <= in30;
  }).length;

  res.json({
    totalProperties: db.properties.length,
    rented: db.properties.filter((p) => p.status === "rented").length,
    available: db.properties.filter((p) => p.status === "available").length,
    totalTenants: db.tenants.length,
    totalRevenue,
    openTickets: db.maintenance.filter((m) => m.status === "pending" || m.status === "active").length,
    expiringLeases,
  });
});

if (require.main === module) {
  app.listen(3000, () => console.log("Server running on http://localhost:3000"));
}

module.exports = app;
module.exports.nextId = nextId;
module.exports.readDB = readDB;
module.exports.writeDB = writeDB;
module.exports.issueToken = issueToken;
module.exports.DEFAULT_DB = DEFAULT_DB;