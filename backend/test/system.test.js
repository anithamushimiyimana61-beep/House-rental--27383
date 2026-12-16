const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const request = require("supertest");

const TEST_ADMIN_USER = "test-admin";
const TEST_ADMIN_PASS = "test-only-password";
process.env.ADMIN_USER = TEST_ADMIN_USER;
process.env.ADMIN_PASS = TEST_ADMIN_PASS;

const app = require("../server");
const DB_FILE = path.join(__dirname, "..", "db.json");

const originalDb = fs.existsSync(DB_FILE) ? fs.readFileSync(DB_FILE) : null;

function resetDb() {
  app.writeDB(JSON.parse(JSON.stringify(app.DEFAULT_DB)));
}

test.after(() => {
  if (originalDb) {
    fs.writeFileSync(DB_FILE, originalDb);
  } else if (fs.existsSync(DB_FILE)) {
    fs.rmSync(DB_FILE);
  }
});

test.beforeEach(() => resetDb());

test("UT-001: nextId returns 1 for an empty array", () => {
  assert.equal(app.nextId([]), 1);
});

test("UT-002: nextId returns max ID plus one", () => {
  assert.equal(app.nextId([{ id: 1 }, { id: 8 }, { id: 3 }]), 9);
});

test("UT-003: payment amount validation accepts positive numbers only", async () => {
  const login = await request(app).post("/api/auth/admin-login").send({ username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS });
  assert.equal(login.status, 200);
  const tenant = await request(app)
    .post("/api/tenants")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ name: "Boundary Tenant", propertyId: 1 });
  assert.equal(tenant.status, 201);

  const zero = await request(app)
    .post("/api/payments")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ tenantId: tenant.body.id, amount: 0 });
  assert.equal(zero.status, 400);

  const negative = await request(app)
    .post("/api/payments")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ tenantId: tenant.body.id, amount: -1 });
  assert.equal(negative.status, 400);

  const positive = await request(app)
    .post("/api/payments")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ tenantId: tenant.body.id, amount: 80000 });
  assert.equal(positive.status, 201);
  assert.equal(positive.body.amount, 80000);
});

test("WB-001: protected route rejects missing and invalid authorization", async () => {
  const missing = await request(app).get("/api/tenants");
  assert.equal(missing.status, 401);

  const invalid = await request(app)
    .get("/api/tenants")
    .set("Authorization", "Bearer invalid-token");
  assert.equal(invalid.status, 401);
});

test("WB-002: tenant creation rejects missing fields and invalid lease dates", async () => {
  const login = await request(app)
    .post("/api/auth/admin-login")
    .send({ username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS });

  const missing = await request(app)
    .post("/api/tenants")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({});
  assert.equal(missing.status, 400);

  const invalidDates = await request(app)
    .post("/api/tenants")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ name: "Invalid Lease", propertyId: 1, leaseStart: "2027-01-02", leaseEnd: "2027-01-01" });
  assert.equal(invalidDates.status, 400);
});

test("WB-003: tenant creation rejects unknown and unavailable properties", async () => {
  const login = await request(app)
    .post("/api/auth/admin-login")
    .send({ username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS });

  const unknown = await request(app)
    .post("/api/tenants")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ name: "Unknown Property", propertyId: 999999 });
  assert.equal(unknown.status, 404);

  await request(app)
    .post("/api/tenants")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ name: "First Tenant", propertyId: 1 });

  const unavailable = await request(app)
    .post("/api/tenants")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ name: "Second Tenant", propertyId: 1 });
  assert.equal(unavailable.status, 409);
});

test("WB-004: payment creation validates tenant presence and existence", async () => {
  const login = await request(app)
    .post("/api/auth/admin-login")
    .send({ username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS });

  const missing = await request(app)
    .post("/api/payments")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ amount: 1000 });
  assert.equal(missing.status, 400);

  const unknown = await request(app)
    .post("/api/payments")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ tenantId: 999999, amount: 1000 });
  assert.equal(unknown.status, 404);
});

test("WB-005: maintenance submission and unknown-ticket update validate branches", async () => {
  const missing = await request(app)
    .post("/api/maintenance")
    .field("tenantName", "Test Tenant");
  assert.equal(missing.status, 400);

  const login = await request(app)
    .post("/api/auth/admin-login")
    .send({ username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS });

  const unknown = await request(app)
    .put("/api/maintenance/999999")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ status: "active" });
  assert.equal(unknown.status, 404);
});

test("WB-006: password reset request and reset use invalid-input branches", async () => {
  const unknownRequest = await request(app)
    .post("/api/auth/reset-request")
    .send({ email: "missing@example.com" });
  assert.equal(unknownRequest.status, 404);

  const invalidReset = await request(app)
    .post("/api/auth/reset-password")
    .send({ email: "missing@example.com", token: "INVALID", newPassword: "new-password" });
  assert.equal(invalidReset.status, 400);
});

test("FT-001: public property listing and search data are available", async () => {
  const response = await request(app).get("/api/properties");
  assert.equal(response.status, 200);
  assert.ok(response.body.length >= 8);
  assert.ok(response.body.some((property) => property.neighborhood === "Kacyiru"));
});

test("FT-002: invalid admin credentials are rejected", async () => {
  const response = await request(app)
    .post("/api/auth/admin-login")
    .send({ username: "admin", password: "wrong" });
  assert.equal(response.status, 401);
});

test("FT-003: protected property route rejects missing authorization", async () => {
  const response = await request(app).post("/api/properties").send({ address: "Blocked" });
  assert.equal(response.status, 401);
});

test("IT-001: property create and delete preserve API consistency", async () => {
  const login = await request(app).post("/api/auth/admin-login").send({ username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS });
  assert.equal(login.status, 200);

  const created = await request(app)
    .post("/api/properties")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ address: "Test Property", neighborhood: "Test", type: "Apartment", rent: 100000, bedrooms: 1, bathrooms: 1 });
  assert.equal(created.status, 201);
  assert.equal(created.body.status, "available");

  const deleted = await request(app)
    .delete(`/api/properties/${created.body.id}`)
    .set("Authorization", `Bearer ${login.body.token}`);
  assert.equal(deleted.status, 200);
  assert.equal(deleted.body.success, true);

  const missing = await request(app)
    .put("/api/properties/999999")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ rent: 1 });
  assert.equal(missing.status, 404);
});

test("IT-002: tenant assignment updates property status and cleanup restores it", async () => {
  const login = await request(app).post("/api/auth/admin-login").send({ username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS });
  const tenant = await request(app)
    .post("/api/tenants")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ name: "Integration Tenant", propertyId: 1, leaseStart: "2026-12-16", leaseEnd: "2027-12-16" });
  assert.equal(tenant.status, 201);

  const rentedProperty = await request(app).get("/api/properties");
  assert.equal(rentedProperty.body.find((property) => property.id === 1).status, "rented");

  const deleted = await request(app)
    .delete(`/api/tenants/${tenant.body.id}`)
    .set("Authorization", `Bearer ${login.body.token}`);
  assert.equal(deleted.status, 200);

  const restoredProperty = await request(app).get("/api/properties");
  assert.equal(restoredProperty.body.find((property) => property.id === 1).status, "available");
});

test("IT-003: payment is recorded and dashboard totals update", async () => {
  const login = await request(app).post("/api/auth/admin-login").send({ username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS });
  const tenant = await request(app)
    .post("/api/tenants")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ name: "Payment Tenant", propertyId: 1 });
  assert.equal(tenant.status, 201);

  const payment = await request(app)
    .post("/api/payments")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ tenantId: tenant.body.id, amount: 125000 });
  assert.equal(payment.status, 201);

  const stats = await request(app).get("/api/stats");
  assert.equal(stats.status, 200);
  assert.equal(stats.body.totalRevenue, 125000);
  assert.equal(stats.body.rented, 1);
});

test("IT-004: maintenance submission and status update work", async () => {
  const submitted = await request(app).post("/api/maintenance").field("tenantName", "Test Tenant")
    .field("title", "Water leak")
    .field("description", "Water is leaking in bathroom");
  assert.equal(submitted.status, 201);

  const login = await request(app).post("/api/auth/admin-login").send({ username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS });
  const updated = await request(app)
    .put(`/api/maintenance/${submitted.body.id}`)
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ status: "active", assignedTo: "Test Contractor" });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.status, "active");
  assert.equal(updated.body.assignedTo, "Test Contractor");
});

test("ST-001: end-to-end tenant, payment, maintenance and stats workflow", async () => {
  const login = await request(app).post("/api/auth/admin-login").send({ username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS });
  assert.equal(login.status, 200);

  const tenant = await request(app).post("/api/tenants")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ name: "System Tenant", propertyId: 1, leaseStart: "2026-12-16", leaseEnd: "2027-12-16" });
  assert.equal(tenant.status, 201);

  const payment = await request(app).post("/api/payments")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ tenantId: tenant.body.id, amount: 150000 });
  assert.equal(payment.status, 201);

  const maintenance = await request(app).post("/api/maintenance")
    .field("tenantName", "System Tenant")
    .field("propertyAddress", "Masoro")
    .field("title", "Door issue")
    .field("description", "Door does not close");
  assert.equal(maintenance.status, 201);

  const stats = await request(app).get("/api/stats");
  assert.equal(stats.status, 200);
  assert.equal(stats.body.totalTenants, 1);
  assert.equal(stats.body.totalRevenue, 150000);
  assert.equal(stats.body.rented, 1);
});

test("RT-001: regression checks protected routes and tenant cleanup", async () => {
  const login = await request(app).post("/api/auth/admin-login").send({ username: TEST_ADMIN_USER, password: TEST_ADMIN_PASS });
  const tenant = await request(app).post("/api/tenants")
    .set("Authorization", `Bearer ${login.body.token}`)
    .send({ name: "Retest Tenant", propertyId: 2 });
  assert.equal(tenant.status, 201);

  const noAuth = await request(app).get("/api/tenants");
  assert.equal(noAuth.status, 401);

  const cleanup = await request(app).delete(`/api/tenants/${tenant.body.id}`)
    .set("Authorization", `Bearer ${login.body.token}`);
  assert.equal(cleanup.status, 200);

  const property = (await request(app).get("/api/properties")).body.find((item) => item.id === 2);
  assert.equal(property.status, "available");
});
