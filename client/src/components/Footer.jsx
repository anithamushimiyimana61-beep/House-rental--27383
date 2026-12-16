import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer style={s.footer}>
      <div style={s.content}>
        <div>
          <h3 style={s.brand}>🏠 RentEasy</h3>
          <p style={s.sub}>Your trusted rental property platform in Kigali, Rwanda.</p>
        </div>
        <div>
          <h4 style={s.heading}>Quick Links</h4>
          <Link to="/" style={s.link}>Home</Link>
          <Link to="/listings" style={s.link}>Listings</Link>
          <Link to="/contact" style={s.link}>Contact</Link>
        </div>
        <div>
          <h4 style={s.heading}>Contact</h4>
          <a href="#" style={s.link}>📧 info@renteasy.rw</a>
          <a href="tel:0781825793" style={s.link}>📞 0781825793</a>
          <a href="#" style={s.link}>📍 KG 11 Ave, Kacyiru, Kigali</a>
        </div>
      </div>
      <div style={s.bottom}>© 2025 RentEasy. All rights reserved.</div>
    </footer>
  )
}

const s = {
  footer: { background:'#0f172a', color:'#fff', padding:'56px 24px 0' },
  content: { maxWidth:1200, margin:'0 auto', display:'flex', gap:48, flexWrap:'wrap', paddingBottom:48, borderBottom:'1px solid rgba(255,255,255,0.08)' },
  brand: { fontSize:'1.2rem', fontWeight:800, marginBottom:10 },
  sub: { color:'rgba(255,255,255,0.5)', fontSize:'0.88rem', maxWidth:220, lineHeight:1.6 },
  heading: { fontSize:'0.8rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px', color:'rgba(255,255,255,0.4)', marginBottom:14 },
  link: { display:'block', color:'rgba(255,255,255,0.65)', fontSize:'0.88rem', marginBottom:10 },
  bottom: { maxWidth:1200, margin:'0 auto', padding:'20px 0', textAlign:'center', color:'rgba(255,255,255,0.3)', fontSize:'0.82rem' },
}
