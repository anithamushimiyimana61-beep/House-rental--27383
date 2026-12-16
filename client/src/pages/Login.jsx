import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  async function login() {
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return }
    try {
      const response = await axios.post('/api/auth/login', form)
      sessionStorage.setItem('clientUser', response.data.name)
      sessionStorage.setItem('clientToken', response.data.token)
      navigate('/')
    } catch {
      setError('Invalid email or password. Please try again.')
    }
  }

  return (
    <div style={s.wrap}>
      {/* Left — House Image */}
      <div style={s.imgSide}>
        <div style={s.imgOverlay} />
        <div style={s.imgContent}>
          <h1 style={s.imgTitle}>🏠 RentEasy</h1>
          <p style={s.imgSub}>Your dream home is just a few clicks away. Browse thousands of verified rental properties.</p>
          <div style={s.imgStats}>
            <div style={s.imgStat}><strong>500+</strong><span>Properties</span></div>
            <div style={s.imgStat}><strong>1,200+</strong><span>Happy Tenants</span></div>
            <div style={s.imgStat}><strong>24/7</strong><span>Support</span></div>
          </div>
        </div>
      </div>

      {/* Right — Login Form */}
      <div style={s.formSide}>
        <div style={s.formBox}>
          <div style={s.logoSmall}>🏠</div>
          <h2 style={s.title}>Welcome back!</h2>
          <p style={s.sub}>Sign in to your account to continue browsing</p>

          {error && <div style={s.error}>⚠️ {error}</div>}

          <div style={s.field}>
            <label style={s.label}>Email Address</label>
            <input style={s.input} type="email" placeholder="your@email.com"
              value={form.email} onChange={e => { setError(''); setForm(f => ({ ...f, email: e.target.value })) }}
              onKeyDown={e => e.key === 'Enter' && login()} />
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input style={s.input} type="password" placeholder="Enter your password"
              value={form.password} onChange={e => { setError(''); setForm(f => ({ ...f, password: e.target.value })) }}
              onKeyDown={e => e.key === 'Enter' && login()} />
          </div>

          <button style={s.btn} onClick={login}>Sign In →</button>

          <p style={s.switchText}>
            Don't have an account? <Link to="/register" style={s.switchLink}>Create one free</Link>
          </p>

          <div style={s.divider}><span>or</span></div>

          <Link to="/" style={s.backBtn}>← Browse without signing in</Link>
        </div>
      </div>
    </div>
  )
}

const s = {
  wrap: { display:'flex', minHeight:'100vh' },

  imgSide: {
    flex:1, position:'relative', overflow:'hidden',
    backgroundImage:"url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=85')",
    backgroundSize:'cover', backgroundPosition:'center',
    display:'flex', alignItems:'flex-end',
  },
  imgOverlay: { position:'absolute', inset:0, background:'linear-gradient(to top, rgba(10,10,30,0.85) 0%, rgba(10,10,30,0.3) 60%, transparent 100%)' },
  imgContent: { position:'relative', zIndex:1, padding:'48px', color:'#fff' },
  imgTitle: { fontSize:'2rem', fontWeight:800, marginBottom:12 },
  imgSub: { fontSize:'1rem', opacity:0.85, lineHeight:1.7, maxWidth:380, marginBottom:32 },
  imgStats: { display:'flex', gap:32 },
  imgStat: { display:'flex', flexDirection:'column', gap:4 },
  'imgStat strong': { fontSize:'1.5rem', fontWeight:800 },
  'imgStat span': { fontSize:'0.8rem', opacity:0.7 },

  formSide: { width:480, background:'#fff', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 24px' },
  formBox: { width:'100%', maxWidth:380 },
  logoSmall: { fontSize:'2.2rem', marginBottom:16 },
  title: { fontSize:'1.8rem', fontWeight:800, color:'#1e293b', marginBottom:8 },
  sub: { fontSize:'0.9rem', color:'#94a3b8', marginBottom:28 },

  error: { background:'#fff1f2', color:'#e94560', border:'1px solid #fecdd3', borderRadius:10, padding:'12px 16px', fontSize:'0.85rem', fontWeight:500, marginBottom:20 },

  field: { marginBottom:18 },
  label: { display:'block', fontSize:'0.78rem', fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:8 },
  input: { width:'100%', padding:'13px 16px', border:'1.5px solid #e2e8f0', borderRadius:10, fontSize:'0.92rem', fontFamily:'inherit', outline:'none', color:'#1e293b', transition:'border-color 0.2s' },

  btn: { width:'100%', padding:'14px', background:'linear-gradient(135deg,#e94560,#c73652)', color:'#fff', border:'none', borderRadius:10, fontSize:'1rem', fontWeight:700, cursor:'pointer', marginTop:8, boxShadow:'0 4px 16px rgba(233,69,96,0.35)' },

  switchText: { textAlign:'center', marginTop:20, fontSize:'0.88rem', color:'#64748b' },
  switchLink: { color:'#e94560', fontWeight:700 },

  divider: { textAlign:'center', margin:'20px 0', color:'#cbd5e1', fontSize:'0.82rem', position:'relative' },

  backBtn: { display:'block', textAlign:'center', padding:'12px', border:'1.5px solid #e2e8f0', borderRadius:10, color:'#64748b', fontSize:'0.88rem', fontWeight:500 },
}
