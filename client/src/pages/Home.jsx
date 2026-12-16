import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PropertyCard from '../components/PropertyCard'
import axios from 'axios'

export default function Home() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({})
  const [featured, setFeatured] = useState([])
  const [search, setSearch] = useState({ loc: '', type: '', rent: '' })

  useEffect(() => {
    axios.get('/api/stats').then(r => setStats(r.data)).catch(() => {})
    axios.get('/api/properties').then(r => setFeatured(r.data.filter(p => p.status === 'available').slice(0, 3))).catch(() => {})
  }, [])

  function handleSearch() {
    const params = new URLSearchParams()
    if (search.loc) params.set('loc', search.loc)
    if (search.type) params.set('type', search.type)
    if (search.rent) params.set('rent', search.rent)
    navigate('/listings?' + params.toString())
  }

  return (
    <div>
      <Navbar />

      {/* HERO */}
      <section style={s.hero}>
        <div style={s.heroOverlay} />
        <div style={s.heroContent}>
          <h1 style={s.heroTitle}>Find Your Perfect Home<br /><span style={{ color: '#e94560' }}>in Kigali, Rwanda</span></h1>
          <p style={s.heroSub}>Browse verified rental properties in Masoro, Kanombe, Kibagabaga, Kabuga and more. Your dream home is just a search away.</p>

          <div style={s.searchBox}>
            <div style={s.searchField}>
              <label style={s.searchLabel}>Location</label>
              <input style={s.searchInput} placeholder="City, neighborhood..." value={search.loc} onChange={e => setSearch({ ...search, loc: e.target.value })} />
            </div>
            <div style={s.searchField}>
              <label style={s.searchLabel}>Property Type</label>
              <select style={s.searchInput} value={search.type} onChange={e => setSearch({ ...search, type: e.target.value })}>
                <option value="">Any Type</option>
                {['Apartment','House','Studio','Salon','Villa'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div style={s.searchField}>
              <label style={s.searchLabel}>Max Rent (RWF/mo)</label>
              <input style={s.searchInput} type="number" placeholder="e.g. 200000" value={search.rent} onChange={e => setSearch({ ...search, rent: e.target.value })} />
            </div>
            <button style={s.searchBtn} onClick={handleSearch}>🔍 Search</button>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section style={s.statsBar}>
        {[
          { value: stats.totalProperties ?? '—', label: 'Properties Listed' },
          { value: stats.available ?? '—', label: 'Available Now' },
          { value: '100%', label: 'Verified Listings' },
          { value: '📞 0781825793', label: 'Call Us Anytime' },
        ].map((item, i) => (
          <div key={i} style={s.statItem}>
            <strong style={s.statValue}>{item.value}</strong>
            <span style={s.statLabel}>{item.label}</span>
          </div>
        ))}
      </section>

      {/* FEATURED */}
      <section style={s.section}>
        <div style={s.sectionHeader}>
          <div>
            <h2 style={s.sectionTitle}>Featured Properties</h2>
            <p style={s.sectionSub}>Hand-picked available rentals just for you</p>
          </div>
          <button style={s.viewAll} onClick={() => navigate('/listings')}>View All →</button>
        </div>
        {featured.length === 0
          ? <p style={{ color: '#94a3b8', textAlign: 'center', padding: '40px 0' }}>No properties available right now. Check back soon!</p>
          : <div style={s.grid}>{featured.map(p => <PropertyCard key={p.id} property={p} />)}</div>
        }
      </section>

      {/* WHY US */}
      <section style={s.whyUs}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h2 style={s.sectionTitle}>Why Choose RentEasy?</h2>
          <p style={s.sectionSub}>We make renting simple, fast, and stress-free</p>
        </div>
        <div style={s.featuresGrid}>
          {[
            { icon: '🔍', title: 'Easy Search', desc: 'Filter by neighborhood, price, type and bedrooms across all of Kigali.' },
            { icon: '✅', title: 'Verified Listings', desc: 'Every property in Masoro, Kanombe, Kibagabaga and more is verified by our team.' },
            { icon: '📞', title: 'Call Directly', desc: 'Call 0781825793 to speak with our team directly — no middlemen, no hidden fees.' },
            { icon: '🇷🇼', title: 'Kigali Based', desc: 'We specialize in Kigali rentals across all districts — Gasabo, Kicukiro, Nyarugenge.' },
          ].map((f, i) => (
            <div key={i} style={s.featureCard}>
              <div style={s.featureIcon}>{f.icon}</div>
              <h3 style={s.featureTitle}>{f.title}</h3>
              <p style={s.featureDesc}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}

const s = {
  hero: { minHeight:'100vh', background:'linear-gradient(135deg,#0f172a 0%,#1e293b 40%,#0f3460 100%)', display:'flex', alignItems:'center', justifyContent:'center', position:'relative', overflow:'hidden', padding:'100px 24px 60px' },
  heroOverlay: { position:'absolute', inset:0, backgroundImage:"url('https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1600&q=60')", backgroundSize:'cover', backgroundPosition:'center', opacity:0.15 },
  heroContent: { position:'relative', zIndex:1, textAlign:'center', maxWidth:820, margin:'0 auto' },
  heroTitle: { fontSize:'clamp(2.2rem,5vw,3.8rem)', fontWeight:800, color:'#fff', lineHeight:1.15, marginBottom:20 },
  heroSub: { fontSize:'1.1rem', color:'rgba(255,255,255,0.7)', marginBottom:40 },
  searchBox: { background:'#fff', borderRadius:16, padding:'20px 24px', display:'flex', gap:16, alignItems:'flex-end', flexWrap:'wrap', boxShadow:'0 20px 60px rgba(0,0,0,0.3)' },
  searchField: { flex:1, minWidth:160, display:'flex', flexDirection:'column', gap:6 },
  searchLabel: { fontSize:'0.72rem', fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px' },
  searchInput: { padding:'11px 14px', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:'0.9rem', fontFamily:'inherit', outline:'none', color:'#1e293b' },
  searchBtn: { padding:'12px 28px', background:'linear-gradient(135deg,#e94560,#c73652)', color:'#fff', border:'none', borderRadius:8, fontSize:'0.95rem', fontWeight:700, whiteSpace:'nowrap', boxShadow:'0 4px 14px rgba(233,69,96,0.4)' },
  statsBar: { background:'#e94560', display:'flex', justifyContent:'center', flexWrap:'wrap' },
  statItem: { flex:1, minWidth:160, padding:'24px 20px', textAlign:'center', borderRight:'1px solid rgba(255,255,255,0.2)' },
  statValue: { display:'block', fontSize:'1.8rem', fontWeight:800, color:'#fff' },
  statLabel: { fontSize:'0.82rem', color:'rgba(255,255,255,0.8)', fontWeight:500 },
  section: { maxWidth:1200, margin:'0 auto', padding:'72px 24px' },
  sectionHeader: { display:'flex', alignItems:'flex-end', justifyContent:'space-between', marginBottom:36 },
  sectionTitle: { fontSize:'1.8rem', fontWeight:800, color:'#1e293b', marginBottom:6 },
  sectionSub: { color:'#64748b', fontSize:'0.95rem' },
  viewAll: { background:'transparent', border:'none', color:'#e94560', fontWeight:600, fontSize:'0.9rem', cursor:'pointer' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))', gap:24 },
  whyUs: { background:'#f8fafc', padding:'72px 24px' },
  featuresGrid: { maxWidth:1200, margin:'0 auto', display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:24 },
  featureCard: { background:'#fff', borderRadius:16, padding:'32px 24px', textAlign:'center', boxShadow:'0 2px 12px rgba(0,0,0,0.06)' },
  featureIcon: { fontSize:'2.2rem', marginBottom:16 },
  featureTitle: { fontSize:'1rem', fontWeight:700, marginBottom:10, color:'#1e293b' },
  featureDesc: { fontSize:'0.88rem', color:'#64748b', lineHeight:1.6 },
}
