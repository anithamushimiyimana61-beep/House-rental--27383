import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import axios from 'axios'

export default function AdminProperties() {
  const [props, setProps] = useState([])
  const [form, setForm] = useState({ address:'', type:'', rent:'', bedrooms:'' })

  const load = () => axios.get('/api/properties').then(r => setProps(r.data)).catch(() => {})
  useEffect(() => { load() }, [])

  async function add() {
    if (!form.address || !form.rent) return alert('Address and rent are required.')
    await axios.post('/api/properties', form)
    setForm({ address:'', type:'', rent:'', bedrooms:'' })
    load()
  }

  async function del(id) {
    if (!confirm('Delete this property?')) return
    await axios.delete(`/api/properties/${id}`)
    load()
  }

  return (
    <AdminLayout>
      <div style={s.formBox}>
        <h2 style={s.formTitle}>➕ Add New Property</h2>
        <div style={s.grid}>
          {[{label:'Address',key:'address',placeholder:'e.g. 123 Main Street'},{label:'Type',key:'type',placeholder:'e.g. Apartment, Villa'},{label:'Monthly Rent ($)',key:'rent',placeholder:'e.g. 1200',type:'number'},{label:'Bedrooms',key:'bedrooms',placeholder:'e.g. 3',type:'number'}].map(f => (
            <div key={f.key} style={s.field}>
              <label style={s.label}>{f.label}</label>
              <input style={s.input} type={f.type||'text'} placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm(p => ({...p,[f.key]:e.target.value}))} />
            </div>
          ))}
          <div style={s.field}><label style={s.label}>&nbsp;</label><button style={s.btn} onClick={add}>Add Property</button></div>
        </div>
      </div>

      <div style={s.tableBox}>
        <h2 style={s.tableTitle}>🏘️ All Properties</h2>
        <table style={s.table}>
          <thead><tr>{['Address','Type','Rent/mo','Bedrooms','Status','Action'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
          <tbody>
            {props.length === 0
              ? <tr><td colSpan={6} style={s.empty}>No properties yet. Add your first one above!</td></tr>
              : props.map(p => (
                <tr key={p.id}>
                  <td style={s.td}><strong>{p.address}</strong></td>
                  <td style={s.td}>{p.type||'—'}</td>
                  <td style={s.td}><strong>${(+p.rent).toLocaleString()}</strong></td>
                  <td style={s.td}>{p.bedrooms||'—'} beds</td>
                  <td style={s.td}><span style={{...s.badge,...(p.status==='available'?s.badgeGreen:s.badgeRed)}}>{p.status}</span></td>
                  <td style={s.td}><button style={s.delBtn} onClick={() => del(p.id)}>🗑 Delete</button></td>
                </tr>
              ))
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
  badgeRed: { background:'#fff1f2', color:'#e94560' },
  delBtn: { background:'transparent', color:'#e94560', border:'1.5px solid #fecdd3', padding:'6px 14px', fontSize:'0.78rem', fontWeight:600, borderRadius:6, cursor:'pointer' },
}
