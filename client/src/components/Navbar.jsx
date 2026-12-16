import { Link, useLocation, useNavigate } from 'react-router-dom'
export default function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const clientUser = sessionStorage.getItem('clientUser')

  function logout() {
    sessionStorage.removeItem('clientUser')
    navigate('/')
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/listings', label: 'Listings' },
    { to: '/maintenance', label: '🔧 Maintenance' },
    { to: '/contact', label: 'Contact' },
  ]

  return (
    <nav style={s.nav}>
      <div style={s.container}>
        <Link to="/" style={s.logo}>🏠 RentEasy</Link>

        <div style={s.links}>
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} style={{ ...s.link, ...(pathname === l.to ? s.active : {}) }}>{l.label}</Link>
          ))}

          {clientUser ? (
            <>
              <span style={s.userGreet}>👤 {clientUser}</span>
              <button onClick={logout} style={s.outlineBtn}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" style={{ ...s.outlineBtn, ...(pathname === '/login' ? s.active : {}) }}>Login</Link>
              <Link to="/register" style={s.btn}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

const s = {
  nav: { position:'fixed', top:0, left:0, right:0, zIndex:999, background:'rgba(255,255,255,0.97)', backdropFilter:'blur(10px)', borderBottom:'1px solid #f1f5f9', boxShadow:'0 2px 12px rgba(0,0,0,0.06)' },
  container: { maxWidth:1200, margin:'0 auto', padding:'0 24px', display:'flex', alignItems:'center', justifyContent:'space-between', height:68 },
  logo: { fontSize:'1.3rem', fontWeight:800, color:'#1e293b' },
  links: { display:'flex', alignItems:'center', gap:8 },
  link: { padding:'8px 14px', borderRadius:8, color:'#64748b', fontSize:'0.9rem', fontWeight:500, transition:'all 0.2s' },
  active: { color:'#e94560', background:'#fff1f2' },
  outlineBtn: { padding:'8px 16px', borderRadius:8, border:'1.5px solid #e2e8f0', color:'#64748b', fontSize:'0.88rem', fontWeight:600, background:'transparent', cursor:'pointer' },
  btn: { padding:'8px 18px', borderRadius:8, background:'linear-gradient(135deg,#e94560,#c73652)', color:'#fff', fontSize:'0.88rem', fontWeight:600, boxShadow:'0 2px 8px rgba(233,69,96,0.3)' },
  userGreet: { fontSize:'0.88rem', fontWeight:600, color:'#1e293b', padding:'0 8px' },
}
