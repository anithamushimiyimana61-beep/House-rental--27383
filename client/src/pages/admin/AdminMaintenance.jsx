import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import axios from 'axios'

const STATUS_COLORS = {
  pending:  { bg:'#fffbeb', color:'#d97706' },
  active:   { bg:'#eff6ff', color:'#2563eb' },
  closed:   { bg:'#f0fdf4', color:'#16a34a' },
}

const PRIORITY_COLORS = {
  low:    { bg:'#f0fdf4', color:'#16a34a' },
  medium: { bg:'#fffbeb', color:'#d97706' },
  high:   { bg:'#fff1f2', color:'#e94560' },
}

export default function AdminMaintenance() {
  const [tickets, setTickets] = useState([])
  const [tenants, setTenants] = useState([])
  const [properties, setProperties] = useState([])
  const [selected, setSelected] = useState(null)
  const [assignTo, setAssignTo] = useState('')
  const [newStatus, setNewStatus] = useState('')

  const load = () => Promise.all([
    axios.get('/api/maintenance'),
    axios.get('/api/tenants'),
    axios.get('/api/properties'),
  ]).then(([m, t, p]) => {
    setTickets(m.data); setTenants(t.data); setProperties(p.data)
  }).catch(() => {})

  useEffect(() => { load() }, [])

  async function updateTicket(id) {
    const body = {}
    if (newStatus) body.status = newStatus
    if (assignTo) body.assignedTo = assignTo
    await axios.put(`/api/maintenance/${id}`, body)
    setSelected(null); setAssignTo(''); setNewStatus('')
    load()
  }

  async function del(id) {
    if (!confirm('Delete this ticket?')) return
    await axios.delete(`/api/maintenance/${id}`)
    load()
  }

  const getName = (id, arr) => arr.find(x => x.id === +id)?.name || arr.find(x => x.id === +id)?.address || '—'

  return (
    <AdminLayout>
      {/* Summary cards */}
      <div style={s.cards}>
        {[
          { label:'Total Tickets', value: tickets.length, color:'#eff6ff', icon:'🎫' },
          { label:'Pending', value: tickets.filter(t => t.status === 'pending').length, color:'#fffbeb', icon:'⏳' },
          { label:'Active', value: tickets.filter(t => t.status === 'active').length, color:'#eff6ff', icon:'🔧' },
          { label:'Closed', value: tickets.filter(t => t.status === 'closed').length, color:'#f0fdf4', icon:'✅' },
        ].map((c, i) => (
          <div key={i} style={s.card}>
            <div style={{ ...s.cardIcon, background: c.color }}>{c.icon}</div>
            <div><p style={s.cardLabel}>{c.label}</p><p style={s.cardValue}>{c.value}</p></div>
          </div>
        ))}
      </div>

      {/* Tickets Table */}
      <div style={s.tableBox}>
        <h2 style={s.tableTitle}>🔧 Maintenance Tickets</h2>
        {tickets.length === 0
          ? <div style={s.empty}><div style={{ fontSize:'2.5rem' }}>🔧</div><p>No maintenance tickets yet.</p></div>
          : <table style={s.table}>
              <thead>
                <tr>{['Tenant','Property','Issue','Priority','Status','Assigned To','Date','Action'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {tickets.map(t => (
                  <tr key={t.id}>
                    <td style={s.td}><strong>{getName(t.tenantId, tenants)}</strong></td>
                    <td style={s.td}>{getName(t.propertyId, properties)}</td>
                    <td style={s.td}>
                      <strong>{t.title}</strong>
                      <p style={{ fontSize:'0.75rem', color:'#94a3b8', marginTop:2 }}>{t.description?.slice(0,50)}...</p>
                      {t.photos?.length > 0 && <span style={s.photoCount}>📷 {t.photos.length} photo{t.photos.length > 1 ? 's' : ''}</span>}
                    </td>
                    <td style={s.td}><span style={{ ...s.badge, ...PRIORITY_COLORS[t.priority] }}>{t.priority}</span></td>
                    <td style={s.td}><span style={{ ...s.badge, ...STATUS_COLORS[t.status] }}>{t.status}</span></td>
                    <td style={s.td}>{t.assignedTo || <span style={{ color:'#94a3b8' }}>Unassigned</span>}</td>
                    <td style={s.td}>{t.createdAt}</td>
                    <td style={s.td}>
                      <div style={{ display:'flex', gap:6 }}>
                        <button style={s.editBtn} onClick={() => { setSelected(t); setNewStatus(t.status); setAssignTo(t.assignedTo || '') }}>✏️ Manage</button>
                        <button style={s.delBtn} onClick={() => del(t.id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
        }
      </div>

      {/* Manage Modal */}
      {selected && (
        <div style={s.modalOverlay} onClick={() => setSelected(null)}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <h3 style={s.modalTitle}>🔧 Manage Ticket #{selected.id}</h3>
            <p style={s.modalSub}><strong>{selected.title}</strong> — {selected.description}</p>

            {selected.photos?.length > 0 && (
              <div style={s.photoGrid}>
                {selected.photos.map((p, i) => (
                  <img key={i} src={`http://localhost:3000${p}`} alt="ticket" style={s.photo} />
                ))}
              </div>
            )}

            <div style={s.field}>
              <label style={s.label}>Update Status</label>
              <select style={s.input} value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                <option value="pending">⏳ Pending</option>
                <option value="active">🔧 Active</option>
                <option value="closed">✅ Closed</option>
              </select>
            </div>
            <div style={s.field}>
              <label style={s.label}>Assign To Contractor</label>
              <input style={s.input} placeholder="Contractor name or company" value={assignTo} onChange={e => setAssignTo(e.target.value)} />
            </div>
            <div style={{ display:'flex', gap:10, marginTop:8 }}>
              <button style={s.saveBtn} onClick={() => updateTicket(selected.id)}>Save Changes</button>
              <button style={s.cancelBtn} onClick={() => setSelected(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}

const s = {
  cards: { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:20, marginBottom:28 },
  card: { background:'#fff', borderRadius:14, padding:'20px 22px', boxShadow:'0 2px 12px rgba(0,0,0,0.06)', display:'flex', alignItems:'center', gap:14 },
  cardIcon: { width:48, height:48, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem', flexShrink:0 },
  cardLabel: { fontSize:'0.72rem', color:'#94a3b8', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:4 },
  cardValue: { fontSize:'1.6rem', fontWeight:700, color:'#1a1a2e', lineHeight:1 },
  tableBox: { background:'#fff', borderRadius:14, padding:'24px 28px', boxShadow:'0 2px 12px rgba(0,0,0,0.06)' },
  tableTitle: { fontSize:'1rem', fontWeight:600, color:'#1a1a2e', marginBottom:18, paddingBottom:12, borderBottom:'1px solid #f1f5f9' },
  table: { width:'100%', borderCollapse:'collapse' },
  th: { padding:'10px 14px', textAlign:'left', fontSize:'0.72rem', fontWeight:600, color:'#94a3b8', textTransform:'uppercase', background:'#f8fafc', borderBottom:'1px solid #f1f5f9' },
  td: { padding:'12px 14px', fontSize:'0.85rem', color:'#4a5568', borderBottom:'1px solid #f8fafc', verticalAlign:'top' },
  badge: { display:'inline-block', padding:'3px 10px', borderRadius:20, fontSize:'0.72rem', fontWeight:700 },
  photoCount: { display:'inline-block', background:'#f1f5f9', color:'#64748b', fontSize:'0.7rem', padding:'2px 8px', borderRadius:10, marginTop:4 },
  editBtn: { background:'#eff6ff', color:'#2563eb', border:'none', padding:'5px 10px', borderRadius:6, fontSize:'0.75rem', fontWeight:600, cursor:'pointer' },
  delBtn: { background:'#fff1f2', color:'#e94560', border:'none', padding:'5px 10px', borderRadius:6, fontSize:'0.75rem', cursor:'pointer' },
  empty: { textAlign:'center', padding:'40px', color:'#94a3b8' },

  modalOverlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center' },
  modal: { background:'#fff', borderRadius:16, padding:32, width:480, maxWidth:'95vw', boxShadow:'0 24px 64px rgba(0,0,0,0.2)' },
  modalTitle: { fontSize:'1.1rem', fontWeight:700, color:'#1a1a2e', marginBottom:8 },
  modalSub: { fontSize:'0.88rem', color:'#64748b', marginBottom:20, lineHeight:1.5 },
  photoGrid: { display:'flex', gap:8, flexWrap:'wrap', marginBottom:20 },
  photo: { width:80, height:80, objectFit:'cover', borderRadius:8, border:'1px solid #e2e8f0' },
  field: { marginBottom:16 },
  label: { display:'block', fontSize:'0.75rem', fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.4px', marginBottom:7 },
  input: { width:'100%', padding:'10px 14px', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:'0.9rem', fontFamily:'inherit', outline:'none', color:'#2d3748' },
  saveBtn: { flex:1, padding:'10px 20px', background:'linear-gradient(135deg,#e94560,#c73652)', color:'#fff', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer' },
  cancelBtn: { padding:'10px 20px', background:'#f1f5f9', color:'#64748b', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer' },
}
