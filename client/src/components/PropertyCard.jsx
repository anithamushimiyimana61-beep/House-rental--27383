import { useNavigate } from 'react-router-dom'

const IMGS = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&q=80',
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&q=80',
  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80',
  'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&q=80',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80',
  'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=600&q=80',
]

export default function PropertyCard({ property }) {
  const navigate = useNavigate()
  const img = IMGS[property.id % IMGS.length]
  const available = property.status === 'available'

  return (
    <div style={s.card}>
      {/* Image */}
      <div style={{ ...s.img, backgroundImage: `url('${img}')` }}>
        <span style={{ ...s.badge, ...(available ? s.badgeGreen : s.badgeRed) }}>
          {available ? '✅ Available' : '🔑 Rented'}
        </span>
        <div style={s.imgOverlay} />
        <div style={s.neighborhood}>{property.neighborhood || ''}</div>
      </div>

      {/* Body */}
      <div style={s.body}>
        <div style={s.priceRow}>
          <div style={s.price}>
            {(+property.rent).toLocaleString()} <span style={s.currency}>RWF</span><span style={s.priceSub}>/mo</span>
          </div>
          <span style={s.typeTag}>{property.type}</span>
        </div>

        <h3 style={s.title}>{property.address}</h3>

        <div style={s.meta}>
          {property.bedrooms > 0 && <span style={s.metaItem}>🛏 {property.bedrooms} Bed{property.bedrooms > 1 ? 's' : ''}</span>}
          {property.bathrooms > 0 && <span style={s.metaItem}>🚿 {property.bathrooms} Bath</span>}
        </div>

        {/* Features */}
        {property.features && property.features.length > 0 && (
          <div style={s.features}>
            {property.features.slice(0, 3).map(f => (
              <span key={f} style={s.featureTag}>{f}</span>
            ))}
            {property.features.length > 3 && <span style={s.featureTag}>+{property.features.length - 3} more</span>}
          </div>
        )}

        {/* Description */}
        {property.description && (
          <p style={s.desc}>{property.description.slice(0, 90)}...</p>
        )}

        {/* Phone */}
        <div style={s.phoneRow}>
          <span style={s.phoneIcon}>📞</span>
          <a href={`tel:${property.phone}`} style={s.phone}>{property.phone || '0781825793'}</a>
        </div>

        {/* Buttons */}
        <div style={s.btnRow}>
          {available
            ? <>
                <a href={`tel:${property.phone || '0781825793'}`} style={s.callBtn}>📞 Call Now</a>
                <button style={s.inquireBtn} onClick={() => navigate(`/contact?property=${encodeURIComponent(property.address)}`)}>📩 Inquire</button>
              </>
            : <button style={s.btnDisabled} disabled>Not Available</button>
          }
        </div>
      </div>
    </div>
  )
}

const s = {
  card: { background:'#fff', borderRadius:16, overflow:'hidden', boxShadow:'0 2px 16px rgba(0,0,0,0.08)', border:'1px solid #f1f5f9', transition:'transform 0.25s, box-shadow 0.25s' },
  img: { height:200, backgroundSize:'cover', backgroundPosition:'center', position:'relative' },
  imgOverlay: { position:'absolute', inset:0, background:'linear-gradient(to top, rgba(0,0,0,0.35) 0%, transparent 60%)' },
  badge: { position:'absolute', top:12, left:12, padding:'4px 12px', borderRadius:20, fontSize:'0.72rem', fontWeight:700, background:'#fff', zIndex:1 },
  badgeGreen: { color:'#16a34a' },
  badgeRed: { color:'#e94560' },
  neighborhood: { position:'absolute', bottom:12, right:12, background:'rgba(0,0,0,0.55)', color:'#fff', fontSize:'0.72rem', fontWeight:600, padding:'3px 10px', borderRadius:12, zIndex:1 },

  body: { padding:'16px 18px' },
  priceRow: { display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:6 },
  price: { fontSize:'1.3rem', fontWeight:800, color:'#e94560' },
  currency: { fontSize:'0.85rem', fontWeight:600, color:'#e94560' },
  priceSub: { fontSize:'0.78rem', fontWeight:500, color:'#94a3b8' },
  typeTag: { background:'#f1f5f9', color:'#475569', fontSize:'0.72rem', fontWeight:700, padding:'3px 10px', borderRadius:20 },

  title: { fontSize:'0.88rem', fontWeight:600, color:'#1e293b', marginBottom:10, lineHeight:1.4 },

  meta: { display:'flex', gap:12, marginBottom:10 },
  metaItem: { fontSize:'0.8rem', color:'#64748b', fontWeight:500 },

  features: { display:'flex', flexWrap:'wrap', gap:6, marginBottom:10 },
  featureTag: { background:'#f0fdf4', color:'#16a34a', fontSize:'0.7rem', fontWeight:600, padding:'3px 9px', borderRadius:20 },

  desc: { fontSize:'0.78rem', color:'#94a3b8', lineHeight:1.5, marginBottom:10 },

  phoneRow: { display:'flex', alignItems:'center', gap:6, marginBottom:12 },
  phoneIcon: { fontSize:'0.85rem' },
  phone: { fontSize:'0.85rem', fontWeight:700, color:'#1e293b' },

  btnRow: { display:'flex', gap:8 },
  callBtn: { flex:1, padding:'9px', background:'linear-gradient(135deg,#16a34a,#15803d)', color:'#fff', border:'none', borderRadius:8, fontSize:'0.82rem', fontWeight:700, textAlign:'center', cursor:'pointer', textDecoration:'none' },
  inquireBtn: { flex:1, padding:'9px', background:'linear-gradient(135deg,#e94560,#c73652)', color:'#fff', border:'none', borderRadius:8, fontSize:'0.82rem', fontWeight:700, cursor:'pointer' },
  btnDisabled: { width:'100%', padding:'9px', background:'#e2e8f0', color:'#94a3b8', border:'none', borderRadius:8, fontSize:'0.82rem', fontWeight:600, cursor:'not-allowed' },
}
