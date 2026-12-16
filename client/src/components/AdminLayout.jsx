import { Link, useLocation, useNavigate } from 'react-router-dom'

export default function AdminLayout({ children }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  function logout() {
    sessionStorage.clear()
    navigate('/admin')
  }

  const user = sessionStorage.getItem('username') || 'admin'
  const links = [
    { to: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
    { to: '/admin/properties', icon: '🏘️', label: 'Properties' },
    { to: '/admin/tenants', icon: '👥', label: 'Tenants' },
    { to: '/admin/payments', icon: '💳', label: 'Payments' },
    { to: '/admin/maintenance', icon: '🔧', label: 'Maintenance' },
  ]

  return (
    <div style={s.wrap}>
      <nav style={s.sidebar}>
        <div style={s.brand}>
          <span style={{ fontSize:'2rem' }}>🏠</span>
          <h2 style={s.brandName}>RentManager</h2>
          <span style={s.brandSub}>Admin Panel</span>
        </div>
        <div style={s.nav}>
          <div style={s.navLabel}>Main Menu</div>
          {links.map(l => (
            <Link key={l.to} to={l.to} style={{ ...s.link, ...(pathname === l.to ? s.activeLink : {}) }}>
              <span>{l.icon}</span> {l.label}
            </Link>
          ))}
        </div>
        <div style={s.footer}>
          <Link to="/" style={s.footerLink}>🌐 View Website</Link>
          <button onClick={logout} style={s.logoutBtn}>🚪 Logout</button>
        </div>
      </nav>

      <div style={s.main}>
        <div style={s.topbar}>
          <span style={s.pageTitle}>{links.find(l => l.to === pathname)?.label || 'Admin'}</span>
          <div style={s.userBox}>
            <div style={s.avatar}>{user[0].toUpperCase()}</div>
            <span style={{ fontSize:'0.88rem', fontWeight:500, color:'#4a5568' }}>{user}</span>
          </div>
        </div>
        <div style={s.content}>{children}</div>
      </div>
    </div>
  )
}

const s = {
  wrap: { display:'flex', minHeight:'100vh' },
  sidebar: { width:240, background:'linear-gradient(180deg,#1a1a2e,#16213e)', color:'#fff', display:'flex', flexDirection:'column', position:'fixed', height:'100vh', zIndex:100 },
  brand: { padding:'28px 24px 20px', borderBottom:'1px solid rgba(255,255,255,0.08)', display:'flex', flexDirection:'column', gap:4 },
  brandName: { fontSize:'1.2rem', fontWeight:700 },
  brandSub: { fontSize:'0.75rem', color:'rgba(255,255,255,0.4)' },
  nav: { padding:'16px 0', flex:1 },
  navLabel: { fontSize:'0.68rem', fontWeight:600, color:'rgba(255,255,255,0.3)', textTransform:'uppercase', letterSpacing:1, padding:'12px 24px 6px' },
  link: { display:'flex', alignItems:'center', gap:12, padding:'12px 24px', color:'rgba(255,255,255,0.6)', fontSize:'0.9rem', fontWeight:500, borderLeft:'3px solid transparent', transition:'all 0.2s' },
  activeLink: { color:'#fff', background:'rgba(233,69,96,0.18)', borderLeftColor:'#e94560' },
  footer: { padding:'16px 24px', borderTop:'1px solid rgba(255,255,255,0.08)', display:'flex', flexDirection:'column', gap:4 },
  footerLink: { color:'rgba(255,255,255,0.5)', fontSize:'0.88rem', padding:'8px 0' },
  logoutBtn: { background:'transparent', border:'none', color:'rgba(255,255,255,0.5)', fontSize:'0.88rem', textAlign:'left', padding:'8px 0', cursor:'pointer' },
  main: { marginLeft:240, flex:1, display:'flex', flexDirection:'column', minHeight:'100vh' },
  topbar: { background:'#fff', padding:'16px 32px', display:'flex', alignItems:'center', justifyContent:'space-between', borderBottom:'1px solid #edf0f7', boxShadow:'0 1px 4px rgba(0,0,0,0.04)', position:'sticky', top:0, zIndex:50 },
  pageTitle: { fontSize:'1.3rem', fontWeight:700, color:'#1a1a2e' },
  userBox: { display:'flex', alignItems:'center', gap:10 },
  avatar: { width:36, height:36, background:'linear-gradient(135deg,#e94560,#c73652)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700, fontSize:'0.9rem' },
  content: { padding:'28px 32px', flex:1, background:'#f4f6fb' },
}
