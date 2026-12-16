import { useState, useEffect } from 'react'
import AdminLayout from '../../components/AdminLayout'
import axios from 'axios'

export default function AdminDashboard() {
  const [stats, setStats] = useState({})
  const [payments, setPayments] = useState([])
  const [tenants, setTenants] = useState([])
  const [properties, setProperties] = useState([])
  const [alerts, setAlerts] = useState([])

  useEffect(() => {
    Promise.all([
      axios.get('/api/stats'),
      axios.get('/api/payments'),
      axios.get('/api/tenants'),
      axios.get('/api/properties'),
      axios.get('/api/lease-alerts'),
    ]).then(([s, p, t, pr, a]) => {
      setStats(s.data); setPayments(p.data); setTenants(t.data)
      setProperties(pr.data); setAlerts(a.data)
    }).catch(() => {})
  }, [])

  const cards = [
    { icon:'🏘️', color:'#eff6ff', label:'Total Properties', value: stats.totalProperties ?? '—' },
    { icon:'✅', color:'#f0fdf4', label:'Available', value: stats.available ?? '—' },
    { icon:'🔑', color:'#fff1f2', label:'Rented', value: stats.rented ?? '—' },
    { icon:'👥', color:'#faf5ff', label:'Total Tenants', value: stats.totalTenants ?? '—' },
    { icon:'💰', color:'#fffbeb', label:'Total Revenue', value: stats.totalRevenue != null ? (+stats.totalRevenue).toLocaleString() + ' RWF' : '—' },
    { icon:'🔧', color:'#fff1f2', label:'Open Tickets', value: stats.openTickets ?? '—' },
  ]

  const recent = [...payments].reverse().slice(0, 5)

  return (
    <AdminLayout>
      {/* Stat Cards */}
      <div style={s.cards}>
        {cards.map((c, i) => (
          <div key={i} style={s.card}>
            <div style={{ ...s.cardIcon, background: c.color }}>{c.icon}</div>
            <div><p style={s.cardLabel}>{c.label}</p><p style={s.cardValue}>{c.value}</p></div>
          </div>
        ))}
      </div>

      {/* FR-LES-02: Lease Expiry Alerts */}
      {alerts.length > 0 && (
        <div style={s.alertBox}>
          <h2 style={s.alertTitle}>⚠️ Lease Expiry Alerts — Expiring within 30 days</h2>
          <div style={s.alertGrid}>
            {alerts.map((a, i) => (
              <div key={i} style={s.alertCard}>
                <div style={s.alertDays}>{a.daysLeft} days left</div>
                <strong style={s.alertName}>{a.tenantName}</strong>
                <p style={s.alertProp}>{a.property}</p>
                <p style={s.alertDate}>Lease ends: {a.leaseEnd}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Payments */}
      <div style={s.tableBox}>
        <h2 style={s.tableTitle}>📋 Recent Payments</h2>
        <table style={s.table}>
          <thead>
            <tr>{['Tenant','Property','Amount','Date','Status'].map(h => <th key={h} style={s.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {recent.length === 0
              ? <tr><td colSpan={5} style={s.empty}>No payments yet.</td></tr>
              : recent.map(p => {
                  const tenant = tenants.find(t => t.id === +p.tenantId)
                  const prop = properties.find(pr => pr.id === +p.propertyId)
                  return (
                    <tr key={p.id}>
                      <td style={s.td}><strong>{tenant?.name || '—'}</strong></td>
                      <td style={s.td}>{prop?.address || '—'}</td>
                      <td style={s.td}><strong>{(+p.amount).toLocaleString()} RWF</strong></td>
                      <td style={s.td}>{p.date}</td>
                      <td style={s.td}><span style={{ ...s.badge, ...(p.status === 'paid' ? s.badgeGreen : s.badgeYellow) }}>{p.status}</span></td>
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
  cards: { display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))', gap:20, marginBottom:28 },
  card: { background:'#fff', borderRadius:14, padding:'20px 22px', boxShadow:'0 2px 12px rgba(0,0,0,0.06)', display:'flex', alignItems:'center', gap:14 },
  cardIcon: { width:50, height:50, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem', flexShrink:0 },
  cardLabel: { fontSize:'0.72rem', color:'#94a3b8', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:4 },
  cardValue: { fontSize:'1.5rem', fontWeight:700, color:'#1a1a2e', lineHeight:1 },

  alertBox: { background:'#fffbeb', border:'1px solid #fde68a', borderRadius:14, padding:'20px 24px', marginBottom:28 },
  alertTitle: { fontSize:'0.95rem', fontWeight:700, color:'#92400e', marginBottom:16 },
  alertGrid: { display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:12 },
  alertCard: { background:'#fff', borderRadius:10, padding:'14px 16px', border:'1px solid #fde68a' },
  alertDays: { fontSize:'0.72rem', fontWeight:700, color:'#d97706', background:'#fef3c7', padding:'2px 10px', borderRadius:20, display:'inline-block', marginBottom:8 },
  alertName: { display:'block', fontSize:'0.9rem', color:'#1e293b', marginBottom:4 },
  alertProp: { fontSize:'0.78rem', color:'#64748b', marginBottom:2 },
  alertDate: { fontSize:'0.75rem', color:'#94a3b8' },

  tableBox: { background:'#fff', borderRadius:14, padding:'24px 28px', boxShadow:'0 2px 12px rgba(0,0,0,0.06)' },
  tableTitle: { fontSize:'1rem', fontWeight:600, color:'#1a1a2e', marginBottom:18, paddingBottom:12, borderBottom:'1px solid #f1f5f9' },
  table: { width:'100%', borderCollapse:'collapse' },
  th: { padding:'10px 16px', textAlign:'left', fontSize:'0.72rem', fontWeight:600, color:'#94a3b8', textTransform:'uppercase', background:'#f8fafc', borderBottom:'1px solid #f1f5f9' },
  td: { padding:'14px 16px', fontSize:'0.88rem', color:'#4a5568', borderBottom:'1px solid #f8fafc' },
  empty: { padding:'32px', textAlign:'center', color:'#94a3b8', fontSize:'0.9rem' },
  badge: { display:'inline-flex', alignItems:'center', gap:5, padding:'4px 12px', borderRadius:20, fontSize:'0.75rem', fontWeight:600 },
  badgeGreen: { background:'#f0fdf4', color:'#16a34a' },
  badgeYellow: { background:'#fffbeb', color:'#d97706' },
}
