import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PropertyCard from '../components/PropertyCard'
import axios from 'axios'

const NEIGHBORHOODS = ['Masoro','Kanombe','Kibagabaga','Kabuga','Remera','Nyamirambo','Kacyiru','Kimironko','Gisozi','Kinyinya']
const TYPES = ['Apartment','House','Studio','Salon','Villa','Duplex']

export default function Listings() {
  const [params] = useSearchParams()
  const [all, setAll] = useState([])
  const [filters, setFilters] = useState({
    loc: params.get('loc') || '',
    type: params.get('type') || '',
    neighborhood: params.get('neighborhood') || '',
    beds: '',
    rent: params.get('rent') || '',
    status: 'available',
    sort: 'default'
  })

  useEffect(() => {
    axios.get('/api/properties').then(r => setAll(r.data)).catch(() => {})
  }, [])

  function set(key, val) { setFilters(f => ({ ...f, [key]: val })) }

  const results = all.filter(p => {
    if (filters.loc && !p.address.toLowerCase().includes(filters.loc.toLowerCase())) return false
    if (filters.neighborhood && p.neighborhood !== filters.neighborhood) return false
    if (filters.type && p.type !== filters.type) return false
    if (filters.beds && +filters.beds === 4 && +p.bedrooms < 4) return false
    if (filters.beds && +filters.beds < 4 && +p.bedrooms !== +filters.beds) return false
    if (filters.rent && +p.rent > +filters.rent) return false
    if (filters.status && p.status !== filters.status) return false
    return true
  }).sort((a, b) => {
    if (filters.sort === 'price-asc') return +a.rent - +b.rent
    if (filters.sort === 'price-desc') return +b.rent - +a.rent
    if (filters.sort === 'beds-desc') return +b.bedrooms - +a.bedrooms
    return 0
  })

  function clear() {
    setFilters({ loc:'', type:'', neighborhood:'', beds:'', rent:'', status:'available', sort:'default' })
  }

  return (
    <div>
      <Navbar />

      <div style={s.pageHeader}>
        <h1 style={s.pageTitle}>Browse Properties in Kigali</h1>
        <p style={s.pageSub}>Find the perfect rental in Masoro, Kanombe, Kibagabaga, Kabuga and more</p>
      </div>

      <div style={s.page}>
        {/* Filters */}
        <aside style={s.filters}>
          <h3 style={s.filterTitle}>🔍 Filter Properties</h3>

          <div style={s.filterGroup}>
            <label style={s.filterLabel}>Search</label>
            <input style={s.filterInput} type="text" placeholder="Address, area..." value={filters.loc} onChange={e => set('loc', e.target.value)} />
          </div>

          <div style={s.filterGroup}>
            <label style={s.filterLabel}>Neighborhood</label>
            <select style={s.filterInput} value={filters.neighborhood} onChange={e => set('neighborhood', e.target.value)}>
              <option value="">All Areas</option>
              {NEIGHBORHOODS.map(n => <option key={n}>{n}</option>)}
            </select>
          </div>

          <div style={s.filterGroup}>
            <label style={s.filterLabel}>Property Type</label>
            <select style={s.filterInput} value={filters.type} onChange={e => set('type', e.target.value)}>
              <option value="">All Types</option>
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>

          <div style={s.filterGroup}>
            <label style={s.filterLabel}>Bedrooms</label>
            <select style={s.filterInput} value={filters.beds} onChange={e => set('beds', e.target.value)}>
              <option value="">Any</option>
              <option value="1">1 Bedroom</option>
              <option value="2">2 Bedrooms</option>
              <option value="3">3 Bedrooms</option>
              <option value="4">4+ Bedrooms</option>
            </select>
          </div>

          <div style={s.filterGroup}>
            <label style={s.filterLabel}>Max Rent (RWF/mo)</label>
            <input style={s.filterInput} type="number" placeholder="e.g. 200000" value={filters.rent} onChange={e => set('rent', e.target.value)} />
          </div>

          <div style={s.filterGroup}>
            <label style={s.filterLabel}>Availability</label>
            <select style={s.filterInput} value={filters.status} onChange={e => set('status', e.target.value)}>
              <option value="available">Available Only</option>
              <option value="">All</option>
            </select>
          </div>

          <button onClick={clear} style={s.clearBtn}>Clear Filters</button>

          {/* Quick area buttons */}
          <div style={{ marginTop:20 }}>
            <p style={{ ...s.filterLabel, marginBottom:10 }}>Quick Search</p>
            <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
              {['Masoro','Kanombe','Kibagabaga','Kabuga','Remera'].map(n => (
                <button key={n} onClick={() => set('neighborhood', n)}
                  style={{ ...s.quickBtn, ...(filters.neighborhood === n ? s.quickBtnActive : {}) }}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Results */}
        <div style={{ flex:1 }}>
          <div style={s.resultsBar}>
            <span style={s.resultCount}>{results.length} propert{results.length !== 1 ? 'ies' : 'y'} found in Kigali</span>
            <select style={s.sortSelect} value={filters.sort} onChange={e => set('sort', e.target.value)}>
              <option value="default">Sort: Default</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="beds-desc">Most Bedrooms</option>
            </select>
          </div>

          {results.length === 0
            ? <div style={s.empty}>
                <div style={{ fontSize:'3rem', marginBottom:12 }}>🏠</div>
                <p style={{ fontSize:'1rem', marginBottom:16 }}>No properties match your filters.</p>
                <button style={s.clearBtn2} onClick={clear}>Clear Filters</button>
              </div>
            : <div style={s.grid}>
                {results.map(p => <PropertyCard key={p.id} property={p} />)}
              </div>
          }
        </div>
      </div>

      <Footer />
    </div>
  )
}

const s = {
  pageHeader: { background:'linear-gradient(135deg,#1e293b,#0f3460)', padding:'100px 24px 48px', textAlign:'center', color:'#fff' },
  pageTitle: { fontSize:'2.2rem', fontWeight:800, marginBottom:10 },
  pageSub: { color:'rgba(255,255,255,0.7)', fontSize:'1rem' },
  page: { maxWidth:1200, margin:'0 auto', padding:'40px 24px', display:'flex', gap:28, alignItems:'flex-start' },
  filters: { width:260, flexShrink:0, background:'#fff', borderRadius:16, padding:24, boxShadow:'0 2px 16px rgba(0,0,0,0.07)', position:'sticky', top:88 },
  filterTitle: { fontSize:'1rem', fontWeight:700, marginBottom:20, color:'#1e293b' },
  filterGroup: { marginBottom:16 },
  filterLabel: { display:'block', fontSize:'0.72rem', fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:7 },
  filterInput: { width:'100%', padding:'10px 12px', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:'0.88rem', fontFamily:'inherit', outline:'none', color:'#1e293b' },
  clearBtn: { width:'100%', marginTop:8, padding:'10px', background:'#f1f5f9', color:'#64748b', border:'none', borderRadius:8, fontWeight:600, fontSize:'0.88rem', cursor:'pointer' },
  quickBtn: { padding:'5px 12px', background:'#f1f5f9', color:'#64748b', border:'none', borderRadius:20, fontSize:'0.75rem', fontWeight:600, cursor:'pointer' },
  quickBtnActive: { background:'#fff1f2', color:'#e94560' },
  resultsBar: { display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 },
  resultCount: { fontSize:'0.9rem', color:'#64748b', fontWeight:500 },
  sortSelect: { padding:'8px 12px', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:'0.85rem', fontFamily:'inherit', outline:'none', color:'#1e293b' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(290px,1fr))', gap:24 },
  empty: { textAlign:'center', padding:'60px 20px', color:'#94a3b8' },
  clearBtn2: { padding:'10px 24px', background:'linear-gradient(135deg,#e94560,#c73652)', color:'#fff', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer' },
}
