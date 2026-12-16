import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function register() {
    if (!form.name || !form.email || !form.password) { setError('Name, email and password are required.'); return }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }

    try {
      await axios.post('/api/auth/register', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      })
      sessionStorage.setItem('clientUser', form.name)
      setSuccess(true)
      setTimeout(() => navigate('/'), 1500)
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.')
    }
  }

  return (
    <div style={s.wrap}>
      {/* Left — House Image */}
      <div style={s.imgSide}>
        <div style={s.imgOverlay} />
        <div style={s.imgContent}>
          <h1 style={s.imgTitle}>🏠 RentEasy</h1>
          <p style={s.imgSub}>Join thousands of happy tenants who found their perfect home through RentEasy.</p>
          <div style={s.features}>
            {['Browse 500+ verified listings','Save your favourite properties','Get notified on new listings','Direct contact with landlords'].map(f => (
              <div key={f} style={s.feature}>
                <span style={s.featureIcon}>✅</span>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Register Form */}
      <div style={s.formSide}>
        <div style={s.formBox}>
          <div style={s.logoSmall}>🏠</div>
          <h2 style={s.title}>Create your account</h2>
          <p style={s.sub}>Start finding your perfect rental home today</p>

          {error && <div style={s.error}>⚠️ {error}</div>}
          {success && <div style={s.successMsg}>✅ Account created! Redirecting...</div>}

          {[
            { label:'Full Name', key:'name', type:'text', placeholder:'John Smith' },
            { label:'Email Address', key:'email', type:'email', placeholder:'your@email.com' },
            { label:'Phone Number', key:'phone', type:'text', placeholder:'+1 555 0100 (optional)' },
            { label:'Password', key:'password', type:'password', placeholder:'Min. 6 characters' },
            { label:'Confirm Password', key:'confirm', type:'password', placeholder:'Repeat your password' },
          ].map(f => (
            <div key={f.key} style={s.field}>
              <label style={s.label}>{f.label}</label>
              <input style={s.input} type={f.type} placeholder={f.placeholder}
                value={form[f.key]} onChange={e => { setError(''); setForm(p => ({ ...p, [f.key]: e.target.value })) }}
                onKeyDown={e => e.key === 'Enter' && register()} />
            </div>
          ))}

          <button style={s.btn} onClick={register}>Create Account →</button>

          <p style={s.switchText}>
            Already have an account? <Link to="/login" style={s.switchLink}>Sign in</Link>
          </p>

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
    backgroundImage:"url('https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=85')",
    backgroundSize:'cover', backgroundPosition:'center',
    display:'flex', alignItems:'flex-end',
  },
  imgOverlay: { position:'absolute', inset:0, background:'linear-gradient(to top, rgba(10,10,30,0.88) 0%, rgba(10,10,30,0.35) 60%, transparent 100%)' },
  imgContent: { position:'relative', zIndex:1, padding:'48px', color:'#fff' },
  imgTitle: { fontSize:'2rem', fontWeight:800, marginBottom:12 },
  imgSub: { fontSize:'1rem', opacity:0.85, lineHeight:1.7, maxWidth:380, marginBottom:28 },
  features: { display:'flex', flexDirection:'column', gap:12 },
  feature: { display:'flex', alignItems:'center', gap:12, fontSize:'0.9rem', opacity:0.9 },
  featureIcon: { fontSize:'1rem' },

  formSide: { width:500, background:'#fff', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 24px', overflowY:'auto' },
  formBox: { width:'100%', maxWidth:400, paddingTop:20 },
  logoSmall: { fontSize:'2.2rem', marginBottom:16 },
  title: { fontSize:'1.8rem', fontWeight:800, color:'#1e293b', marginBottom:8 },
  sub: { fontSize:'0.9rem', color:'#94a3b8', marginBottom:24 },

  error: { background:'#fff1f2', color:'#e94560', border:'1px solid #fecdd3', borderRadius:10, padding:'12px 16px', fontSize:'0.85rem', fontWeight:500, marginBottom:16 },
  successMsg: { background:'#f0fdf4', color:'#16a34a', border:'1px solid #bbf7d0', borderRadius:10, padding:'12px 16px', fontSize:'0.85rem', fontWeight:500, marginBottom:16 },

  field: { marginBottom:14 },
  label: { display:'block', fontSize:'0.78rem', fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:7 },
  input: { width:'100%', padding:'12px 16px', border:'1.5px solid #e2e8f0', borderRadius:10, fontSize:'0.92rem', fontFamily:'inherit', outline:'none', color:'#1e293b' },

  btn: { width:'100%', padding:'14px', background:'linear-gradient(135deg,#e94560,#c73652)', color:'#fff', border:'none', borderRadius:10, fontSize:'1rem', fontWeight:700, cursor:'pointer', marginTop:8, boxShadow:'0 4px 16px rgba(233,69,96,0.35)' },

  switchText: { textAlign:'center', marginTop:18, fontSize:'0.88rem', color:'#64748b' },
  switchLink: { color:'#e94560', fontWeight:700 },

  backBtn: { display:'block', textAlign:'center', marginTop:14, padding:'12px', border:'1.5px solid #e2e8f0', borderRadius:10, color:'#64748b', fontSize:'0.88rem', fontWeight:500 },
}
