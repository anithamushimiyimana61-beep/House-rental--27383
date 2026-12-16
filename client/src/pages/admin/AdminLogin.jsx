import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState(false)

  async function login() {
    try {
      const response = await axios.post('/api/auth/admin-login', form)
      const { token } = response.data
      sessionStorage.setItem('loggedIn', 'true')
      sessionStorage.setItem('username', form.username)
      sessionStorage.setItem('adminToken', token)
      axios.defaults.headers.common.Authorization = `Bearer ${token}`
      navigate('/admin/dashboard')
    } catch {
      setError(true)
    }
  }

  return (
    <div style={s.wrap}>
      {/* Left — House Image */}
      <div style={s.imgSide}>
        <div style={s.imgOverlay} />
        <div style={s.imgContent}>
          <h1 style={s.imgTitle}>🏠 RentManager</h1>
          <p style={s.imgSub}>The complete admin panel to manage your rental properties, tenants, and payments.</p>
          <div style={s.features}>
            {[
              { icon:'🏘️', text:'Manage all your properties' },
              { icon:'👥', text:'Track tenants & leases' },
              { icon:'💳', text:'Record & monitor payments' },
              { icon:'📊', text:'Real-time dashboard stats' },
            ].map(f => (
              <div key={f.text} style={s.feature}>
                <span style={s.fIcon}>{f.icon}</span>
                <span>{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Login Form */}
      <div style={s.formSide}>
        <div style={s.formBox}>
          <div style={s.badge}>Admin Portal</div>
          <h2 style={s.title}>Welcome back 👋</h2>
          <p style={s.sub}>Sign in to manage your properties</p>

          {error && <div style={s.error}>❌ Invalid username or password.</div>}

          {[
            { label:'Username', key:'username', type:'text', placeholder:'Enter your username' },
            { label:'Password', key:'password', type:'password', placeholder:'Enter your password' },
          ].map(f => (
            <div key={f.key} style={s.field}>
              <label style={s.label}>{f.label}</label>
              <input style={s.input} type={f.type} placeholder={f.placeholder}
                value={form[f.key]}
                onChange={e => { setError(false); setForm(p => ({ ...p, [f.key]: e.target.value })) }}
                onKeyDown={e => e.key === 'Enter' && login()} />
            </div>
          ))}

          <button style={s.btn} onClick={login}>Sign In →</button>

          <Link to="/" style={s.backBtn}>← Back to Client Website</Link>
        </div>
      </div>
    </div>
  )
}

const s = {
  wrap: { display:'flex', minHeight:'100vh' },

  imgSide: {
    flex:1, position:'relative', overflow:'hidden',
    backgroundImage:"url('https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200&q=85')",
    backgroundSize:'cover', backgroundPosition:'center',
    display:'flex', alignItems:'flex-end',
  },
  imgOverlay: { position:'absolute', inset:0, background:'linear-gradient(to top, rgba(10,10,30,0.9) 0%, rgba(10,10,30,0.4) 55%, rgba(233,69,96,0.15) 100%)' },
  imgContent: { position:'relative', zIndex:1, padding:'48px', color:'#fff' },
  imgTitle: { fontSize:'2rem', fontWeight:800, marginBottom:12 },
  imgSub: { fontSize:'1rem', opacity:0.85, lineHeight:1.7, maxWidth:380, marginBottom:28 },
  features: { display:'flex', flexDirection:'column', gap:14 },
  feature: { display:'flex', alignItems:'center', gap:12, fontSize:'0.9rem', opacity:0.9 },
  fIcon: { fontSize:'1.2rem', width:28 },

  formSide: { width:480, background:'#fff', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 24px' },
  formBox: { width:'100%', maxWidth:360 },

  badge: { display:'inline-block', background:'#fff1f2', color:'#e94560', fontSize:'0.75rem', fontWeight:700, padding:'5px 14px', borderRadius:20, marginBottom:20, letterSpacing:'0.5px', textTransform:'uppercase' },
  title: { fontSize:'1.8rem', fontWeight:800, color:'#1e293b', marginBottom:8 },
  sub: { fontSize:'0.9rem', color:'#94a3b8', marginBottom:28 },

  error: { background:'#fff1f2', color:'#e94560', border:'1px solid #fecdd3', borderRadius:10, padding:'12px 16px', fontSize:'0.85rem', fontWeight:500, marginBottom:20 },

  field: { marginBottom:18 },
  label: { display:'block', fontSize:'0.78rem', fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:8 },
  input: { width:'100%', padding:'13px 16px', border:'1.5px solid #e2e8f0', borderRadius:10, fontSize:'0.92rem', fontFamily:'inherit', outline:'none', color:'#1e293b' },

  btn: { width:'100%', padding:'14px', background:'linear-gradient(135deg,#e94560,#c73652)', color:'#fff', border:'none', borderRadius:10, fontSize:'1rem', fontWeight:700, cursor:'pointer', marginTop:6, boxShadow:'0 4px 16px rgba(233,69,96,0.35)' },

  backBtn: { display:'block', textAlign:'center', marginTop:16, padding:'12px', border:'1.5px solid #e2e8f0', borderRadius:10, color:'#64748b', fontSize:'0.88rem', fontWeight:500 },
}
