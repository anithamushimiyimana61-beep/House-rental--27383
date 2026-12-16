import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import axios from 'axios'

export default function AdminTenants() {
  const [tenants, setTenants] = useState([])
  const [properties, setProperties] = useState([])
  const [form, setForm] = useState({ name:'', email:'', phone:'', propertyId:'', leaseStart:'', leaseEnd:'' })

  const load = () => Promise.all([axios.get('/api/tenants'), axios.get('/api/properties')]).then(([t, p]) => { setTenants(t.data); setProperties(p.data) }).catch(() => {})
  useEffect(() => { load() }, [])

  async function add() {
    if (!form.name || !form.propertyId) return alert('Name and property are required.')
    await axios.post('/api/tenants', form)
    setForm({ name:'', email:'', phone:'', propertyId:'', leaseStart:'', leaseEnd:'' })
    load()
  }

  async function del(id) {
    if (!confirm('Remove this tenant?')) return
    await axios.delete(`/api/tenants/${id}`)
    load()
  }

  const available = properties.filter(p => p.status === 'available')

  return (
    <AdminLayout>
      <div style={s.formBox}>
        <h2 style={s.formTitle}>➕ Add New Tenant</h2>
        <div style={s.grid}>
          {[{label:'Full Name',key:'name',placeholder:'e.g. John Smith'},{label:'Email',key:'email',type:'email',placeholder:'john@email.com'},{label:'Phone',key:'phone',placeholder:'+1 555 0100'},{label:'Lease Start',key:'leaseStart',type:'date'},{label:'Lease End',key:'leaseEnd',type:'date'}].map(f => (
            <div key={f.key} style={s.field}>
              <label style={s.label}>{f.label}</label>
              <input style={s.input} type={f.type||'text'} placeholder={f.placeholder||''} value={form[f.key]} onChange={e => setForm(p => ({...p,[f.key]:e.target.value}))} />
            </div>
          ))}
          <div style={s.field}>
            <label style={s.label}>Assign Property</label>
            <select style={s.input} value={form.propertyId} onChange={e => setForm(p => ({...p,propertyId:e.target.value}))}>
              <option value="">Select available property</option>
              {available.map(p => <option key={p.id} value={p.id}>{p.address}</option>)}
            </select>
          </div>
          <div style={s.field}><label style={s.label}>&nbsp;</label><button style={s.btn} onClick={add}>Add Tenant</button></div>
        </div>
      </div>

      <div style={s.tableBox}>
        <h2 style={s.tableTitle}>👥 All Tenants</h2>
        <table style={s.table}>
          <thead><tr>{['Name','Email','Phone','Property','Lease Start','Lease End','Action'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
          <tbody>
            {tenants.length === 0
              ? <tr><td colSpan={7} style={s.empty}>No tenants yet.</td></tr>
              : tenants.map(t => {
                  const prop = properties.find(p => p.id === +t.propertyId)
                  return (
                    <tr key={t.id}>
                      <td style={s.td}><strong>{t.name}</strong></td>
                      <td style={s.td}>{t.email||'—'}</td>
                      <td style={s.td}>{t.phone||'—'}</td>
                      <td style={s.td}>{prop?.address||'—'}</td>
                      <td style={s.td}>{t.leaseStart||'—'}</td>
                      <td style={s.td}>{t.leaseEnd||'—'}</td>
                      <td style={s.td}><button style={s.delBtn} onClick={() => del(t.id)}>🗑 Remove</button></td>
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
  delBtn: { background:'transparent', color:'#e94560', border:'1.5px solid #fecdd3', padding:'6px 14px', fontSize:'0.78rem', fontWeight:600, borderRadius:6, cursor:'pointer' },
}
