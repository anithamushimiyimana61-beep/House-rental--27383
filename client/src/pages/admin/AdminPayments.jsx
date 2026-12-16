import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import axios from 'axios'

export default function AdminPayments() {
  const [payments, setPayments] = useState([])
  const [tenants, setTenants] = useState([])
  const [properties, setProperties] = useState([])
  const [form, setForm] = useState({ tenantId:'', propertyId:'', amount:'', month:'', status:'paid' })

  const load = () => Promise.all([axios.get('/api/payments'), axios.get('/api/tenants'), axios.get('/api/properties')]).then(([p, t, pr]) => { setPayments(p.data); setTenants(t.data); setProperties(pr.data) }).catch(() => {})
  useEffect(() => { load() }, [])

  function onTenantChange(tid) {
    const tenant = tenants.find(t => t.id === +tid)
    setForm(f => ({ ...f, tenantId: tid, propertyId: tenant ? String(tenant.propertyId) : '' }))
  }

  async function add() {
    if (!form.tenantId || !form.amount) return alert('Tenant and amount are required.')
    await axios.post('/api/payments', form)
    setForm({ tenantId:'', propertyId:'', amount:'', month:'', status:'paid' })
    load()
  }

  async function del(id) {
    if (!confirm('Delete this payment?')) return
    await axios.delete(`/api/payments/${id}`)
    load()
  }

  const selectedProp = properties.find(p => p.id === +form.propertyId)

  return (
    <AdminLayout>
      <div style={s.formBox}>
        <h2 style={s.formTitle}>➕ Record Payment</h2>
        <div style={s.grid}>
          <div style={s.field}>
            <label style={s.label}>Tenant</label>
            <select style={s.input} value={form.tenantId} onChange={e => onTenantChange(e.target.value)}>
              <option value="">Select tenant</option>
              {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div style={s.field}>
            <label style={s.label}>Property</label>
            <input style={{...s.input, background:'#f8fafc'}} readOnly value={selectedProp?.address || 'Auto-filled'} />
          </div>
          <div style={s.field}>
            <label style={s.label}>Amount ($)</label>
            <input style={s.input} type="number" placeholder="e.g. 1200" value={form.amount} onChange={e => setForm(f => ({...f,amount:e.target.value}))} />
          </div>
          <div style={s.field}>
            <label style={s.label}>Month</label>
            <input style={s.input} placeholder="e.g. June 2025" value={form.month} onChange={e => setForm(f => ({...f,month:e.target.value}))} />
          </div>
          <div style={s.field}>
            <label style={s.label}>Status</label>
            <select style={s.input} value={form.status} onChange={e => setForm(f => ({...f,status:e.target.value}))}>
              <option value="paid">✅ Paid</option>
              <option value="pending">⏳ Pending</option>
            </select>
          </div>
          <div style={s.field}><label style={s.label}>&nbsp;</label><button style={s.btn} onClick={add}>Record Payment</button></div>
        </div>
      </div>

      <div style={s.tableBox}>
        <h2 style={s.tableTitle}>💳 Payment History</h2>
        <table style={s.table}>
          <thead><tr>{['Tenant','Property','Amount','Month','Date','Status','Action'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
          <tbody>
            {payments.length === 0
              ? <tr><td colSpan={7} style={s.empty}>No payments yet.</td></tr>
              : [...payments].reverse().map(p => {
                  const tenant = tenants.find(t => t.id === +p.tenantId)
                  const prop = properties.find(pr => pr.id === +p.propertyId)
                  return (
                    <tr key={p.id}>
                      <td style={s.td}><strong>{tenant?.name||'—'}</strong></td>
                      <td style={s.td}>{prop?.address||'—'}</td>
                      <td style={s.td}><strong>${(+p.amount).toLocaleString()}</strong></td>
                      <td style={s.td}>{p.month||'—'}</td>
                      <td style={s.td}>{p.date}</td>
                      <td style={s.td}><span style={{...s.badge,...(p.status==='paid'?s.badgeGreen:s.badgeYellow)}}>{p.status}</span></td>
                      <td style={s.td}><button style={s.delBtn} onClick={() => del(p.id)}>🗑 Delete</button></td>
                    </tr>
                  )
                })
            }
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}

const s = {
  formBox: { background:'#fff', borderRadius:14, padding:'24px 28px', marginBottom:24, boxShadow:'0 2px 12px rgba(0,0,0,0.06)' },
  formTitle: { fontSize:'1rem', fontWeight:600, color:'#1a1a2e', marginBottom:18, paddingBottom:12, borderBottom:'1px solid #f1f5f9' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:14, alignItems:'end' },
  field: { display:'flex', flexDirection:'column', gap:6 },
  label: { fontSize:'0.78rem', fontWeight:600, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.4px' },
  input: { padding:'10px 14px', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:'0.9rem', fontFamily:'inherit', outline:'none', color:'#2d3748' },
  btn: { padding:'10px 22px', background:'linear-gradient(135deg,#e94560,#c73652)', color:'#fff', border:'none', borderRadius:8, fontSize:'0.88rem', fontWeight:600, cursor:'pointer', height:42 },
  tableBox: { background:'#fff', borderRadius:14, padding:'24px 28px', boxShadow:'0 2px 12px rgba(0,0,0,0.06)' },
  tableTitle: { fontSize:'1rem', fontWeight:600, color:'#1a1a2e', marginBottom:18, paddingBottom:12, borderBottom:'1px solid #f1f5f9' },
  table: { width:'100%', borderCollapse:'collapse' },
  th: { padding:'10px 16px', textAlign:'left', fontSize:'0.75rem', fontWeight:600, color:'#94a3b8', textTransform:'uppercase', background:'#f8fafc', borderBottom:'1px solid #f1f5f9' },
  td: { padding:'14px 16px', fontSize:'0.88rem', color:'#4a5568', borderBottom:'1px solid #f8fafc' },
  empty: { padding:'32px', textAlign:'center', color:'#94a3b8', fontSize:'0.9rem' },
  badge: { display:'inline-flex', alignItems:'center', gap:5, padding:'4px 12px', borderRadius:20, fontSize:'0.75rem', fontWeight:600 },
  badgeGreen: { background:'#f0fdf4', color:'#16a34a' },
  badgeYellow: { background:'#fffbeb', color:'#d97706' },
  delBtn: { background:'transparent', color:'#e94560', border:'1.5px solid #fecdd3', padding:'6px 14px', fontSize:'0.78rem', fontWeight:600, borderRadius:6, cursor:'pointer' },
}
