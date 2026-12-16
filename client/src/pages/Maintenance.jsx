import { useState } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import axios from 'axios'

export default function Maintenance() {
  const [form, setForm] = useState({ tenantName:'', propertyAddress:'', title:'', description:'', priority:'medium' })
  const [photos, setPhotos] = useState([])
  const [previews, setPreviews] = useState([])
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  function handlePhotos(e) {
    const files = Array.from(e.target.files)
    setPhotos(files)
    setPreviews(files.map(f => URL.createObjectURL(f)))
  }

  async function submit() {
    if (!form.tenantName || !form.title || !form.description) {
      setError('Name, issue title and description are required.'); return
    }
    const data = new FormData()
    Object.entries(form).forEach(([k, v]) => data.append(k, v))
    photos.forEach(p => data.append('photos', p))

    try {
      await axios.post('/api/maintenance', data, { headers: { 'Content-Type': 'multipart/form-data' } })
      setSent(true)
      setForm({ tenantName:'', propertyAddress:'', title:'', description:'', priority:'medium' })
      setPhotos([]); setPreviews([])
      window.scrollTo({ top:0, behavior:'smooth' })
    } catch {
      setError('Failed to submit ticket. Please try again.')
    }
  }

  return (
    <div>
      <Navbar />
      <div style={s.pageHeader}>
        <h1 style={s.pageTitle}>🔧 Maintenance Request</h1>
        <p style={s.pageSub}>Report an issue with your rental property and we'll get it fixed fast</p>
      </div>

      <div style={s.page}>
        {/* Info panel */}
        <div style={s.infoCol}>
          <h2 style={s.infoTitle}>How it works</h2>
          <div style={s.steps}>
            {[
              { icon:'📝', step:'1', title:'Submit a Ticket', desc:'Fill in the form with details about the issue in your property.' },
              { icon:'🔔', step:'2', title:'We Review It', desc:'Our team reviews your request and assigns a contractor within 24 hours.' },
              { icon:'🔧', step:'3', title:'Issue Fixed', desc:'The contractor visits and resolves the issue. You get notified when done.' },
            ].map(s2 => (
              <div key={s2.step} style={s.step}>
                <div style={s.stepIcon}>{s2.icon}</div>
                <div>
                  <strong style={s.stepTitle}>{s2.title}</strong>
                  <p style={s.stepDesc}>{s2.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div style={s.contactBox}>
            <p style={s.contactTitle}>📞 Urgent Issue?</p>
            <a href="tel:0781825793" style={s.contactPhone}>Call 0781825793</a>
            <p style={s.contactHours}>Available Mon–Sat, 8AM–6PM</p>
          </div>
        </div>

        {/* Form */}
        <div style={s.formBox}>
          <h2 style={s.formTitle}>Submit Maintenance Request</h2>

          {sent && <div style={s.success}>✅ Your maintenance request has been submitted! We'll contact you within 24 hours.</div>}
          {error && <div style={s.errorMsg}>⚠️ {error}</div>}

          {[
            { label:'Your Full Name', key:'tenantName', type:'text', placeholder:'e.g. Jean Pierre Habimana' },
            { label:'Property Address', key:'propertyAddress', type:'text', placeholder:'e.g. Masoro, Gasabo District, Kigali' },
            { label:'Issue Title', key:'title', type:'text', placeholder:'e.g. Broken water pipe, No electricity' },
          ].map(f => (
            <div key={f.key} style={s.field}>
              <label style={s.label}>{f.label}</label>
              <input style={s.input} type={f.type} placeholder={f.placeholder}
                value={form[f.key]} onChange={e => { setError(''); set(f.key, e.target.value) }} />
            </div>
          ))}

          <div style={s.field}>
            <label style={s.label}>Priority Level</label>
            <div style={s.priorityRow}>
              {[
                { val:'low', label:'🟢 Low', desc:'Not urgent' },
                { val:'medium', label:'🟡 Medium', desc:'Needs attention' },
                { val:'high', label:'🔴 High', desc:'Urgent!' },
              ].map(p => (
                <div key={p.val} style={{ ...s.priorityBtn, ...(form.priority === p.val ? s.priorityActive : {}) }}
                  onClick={() => set('priority', p.val)}>
                  <span style={{ fontWeight:700 }}>{p.label}</span>
                  <span style={{ fontSize:'0.72rem', color:'#94a3b8' }}>{p.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={s.field}>
            <label style={s.label}>Description</label>
            <textarea style={{ ...s.input, resize:'vertical' }} rows={4}
              placeholder="Describe the issue in detail — when it started, how severe it is, etc."
              value={form.description} onChange={e => { setError(''); set('description', e.target.value) }} />
          </div>

          <div style={s.field}>
            <label style={s.label}>Attach Photos (optional, max 5)</label>
            <label style={s.uploadArea}>
              <input type="file" accept="image/*" multiple style={{ display:'none' }} onChange={handlePhotos} />
              <span style={{ fontSize:'2rem' }}>📷</span>
              <span style={{ fontSize:'0.88rem', color:'#64748b', marginTop:6 }}>Click to upload photos</span>
              <span style={{ fontSize:'0.75rem', color:'#94a3b8' }}>JPG, PNG up to 5MB each</span>
            </label>
            {previews.length > 0 && (
              <div style={s.previewGrid}>
                {previews.map((p, i) => <img key={i} src={p} alt="preview" style={s.preview} />)}
              </div>
            )}
          </div>

          <button style={s.btn} onClick={submit}>Submit Request 🔧</button>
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
  page: { maxWidth:1100, margin:'0 auto', padding:'56px 24px', display:'flex', gap:40, flexWrap:'wrap', alignItems:'flex-start' },

  infoCol: { flex:1, minWidth:260 },
  infoTitle: { fontSize:'1.3rem', fontWeight:700, marginBottom:24, color:'#1e293b' },
  steps: { display:'flex', flexDirection:'column', gap:20, marginBottom:32 },
  step: { display:'flex', gap:16, alignItems:'flex-start' },
  stepIcon: { fontSize:'1.5rem', width:44, height:44, background:'#f1f5f9', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 },
  stepTitle: { display:'block', fontSize:'0.95rem', color:'#1e293b', marginBottom:4 },
  stepDesc: { fontSize:'0.85rem', color:'#64748b', lineHeight:1.5 },
  contactBox: { background:'linear-gradient(135deg,#e94560,#c73652)', borderRadius:14, padding:'20px 24px', color:'#fff' },
  contactTitle: { fontSize:'0.88rem', fontWeight:600, opacity:0.85, marginBottom:8 },
  contactPhone: { display:'block', fontSize:'1.4rem', fontWeight:800, color:'#fff', marginBottom:4 },
  contactHours: { fontSize:'0.78rem', opacity:0.75 },

  formBox: { flex:1.4, minWidth:300, background:'#fff', borderRadius:16, padding:36, boxShadow:'0 4px 24px rgba(0,0,0,0.08)' },
  formTitle: { fontSize:'1.2rem', fontWeight:700, marginBottom:24, color:'#1e293b' },
  success: { background:'#f0fdf4', color:'#16a34a', border:'1px solid #bbf7d0', borderRadius:10, padding:'14px 18px', marginBottom:20, fontWeight:500, fontSize:'0.9rem' },
  errorMsg: { background:'#fff1f2', color:'#e94560', border:'1px solid #fecdd3', borderRadius:10, padding:'12px 16px', marginBottom:16, fontSize:'0.85rem', fontWeight:500 },

  field: { marginBottom:18 },
  label: { display:'block', fontSize:'0.75rem', fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:8 },
  input: { width:'100%', padding:'11px 14px', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:'0.9rem', fontFamily:'inherit', outline:'none', color:'#1e293b' },

  priorityRow: { display:'flex', gap:10 },
  priorityBtn: { flex:1, padding:'10px 8px', border:'1.5px solid #e2e8f0', borderRadius:10, cursor:'pointer', textAlign:'center', display:'flex', flexDirection:'column', gap:2, transition:'all 0.2s' },
  priorityActive: { border:'1.5px solid #e94560', background:'#fff1f2' },

  uploadArea: { display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', border:'2px dashed #e2e8f0', borderRadius:10, padding:'24px', cursor:'pointer', gap:4 },
  previewGrid: { display:'flex', gap:8, flexWrap:'wrap', marginTop:12 },
  preview: { width:72, height:72, objectFit:'cover', borderRadius:8, border:'1px solid #e2e8f0' },

  btn: { width:'100%', padding:'14px', background:'linear-gradient(135deg,#e94560,#c73652)', color:'#fff', border:'none', borderRadius:10, fontSize:'1rem', fontWeight:700, cursor:'pointer', boxShadow:'0 4px 16px rgba(233,69,96,0.35)' },
}
