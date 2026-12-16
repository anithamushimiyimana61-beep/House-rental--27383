import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function Contact() {
  const [params] = useSearchParams()
  const [form, setForm] = useState({ name:'', email:'', phone:'', property: params.get('property') || '', message:'' })
  const [sent, setSent] = useState(false)

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  function send() {
    if (!form.name || !form.email || !form.message) return alert('Please fill in name, email and message.')
    setSent(true)
    setForm({ name:'', email:'', phone:'', property:'', message:'' })
    window.scrollTo({ top:0, behavior:'smooth' })
  }

  const info = [
    { icon:'📧', label:'Email', value:'info@renteasy.rw' },
    { icon:'📞', label:'Phone', value:'0781825793' },
    { icon:'📍', label:'Office', value:'KG 11 Ave, Kacyiru, Kigali, Rwanda' },
    { icon:'🕐', label:'Hours', value:'Mon–Sat: 8:00 AM – 6:00 PM' },
  ]

  return (
    <div>
      <Navbar />
      <div style={s.pageHeader}>
        <h1 style={s.pageTitle}>Contact Us</h1>
        <p style={s.pageSub}>Have a question or want to inquire about a property? We'd love to hear from you.</p>
      </div>

      <div style={s.page}>
        <div style={s.infoCol}>
          <h2 style={s.infoTitle}>Get In Touch</h2>
          <p style={s.infoDesc}>Our team is available Monday to Friday, 9am – 6pm to help you find your perfect rental.</p>
          {info.map((item, i) => (
            <div key={i} style={s.infoItem}>
              <span style={s.infoIcon}>{item.icon}</span>
              <div><strong style={s.infoLabel}>{item.label}</strong><p style={s.infoValue}>{item.value}</p></div>
            </div>
          ))}
        </div>

        <div style={s.formBox}>
          <h2 style={s.formTitle}>Send an Inquiry</h2>
          {sent && <div style={s.success}>✅ Your inquiry has been sent! We'll get back to you within 24 hours.</div>}
          {[
            { label:'Full Name', key:'name', type:'text', placeholder:'Your full name' },
            { label:'Email Address', key:'email', type:'email', placeholder:'your@email.com' },
            { label:'Phone Number', key:'phone', type:'text', placeholder:'+1 555 0100' },
            { label:'Property of Interest', key:'property', type:'text', placeholder:'Property address or General inquiry' },
          ].map(f => (
            <div key={f.key} style={s.field}>
              <label style={s.label}>{f.label}</label>
              <input style={s.input} type={f.type} placeholder={f.placeholder} value={form[f.key]} onChange={e => set(f.key, e.target.value)} />
            </div>
          ))}
          <div style={s.field}>
            <label style={s.label}>Message</label>
            <textarea style={{ ...s.input, resize:'vertical' }} rows={5} placeholder="Tell us what you're looking for..." value={form.message} onChange={e => set('message', e.target.value)} />
          </div>
          <button style={s.btn} onClick={send}>Send Inquiry 📩</button>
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
  page: { maxWidth:1100, margin:'0 auto', padding:'56px 24px', display:'flex', gap:40, flexWrap:'wrap' },
  infoCol: { flex:1, minWidth:260 },
  infoTitle: { fontSize:'1.5rem', fontWeight:700, marginBottom:14 },
  infoDesc: { color:'#64748b', lineHeight:1.7, marginBottom:32, fontSize:'0.95rem' },
  infoItem: { display:'flex', gap:16, alignItems:'flex-start', marginBottom:22 },
  infoIcon: { fontSize:'1.4rem', marginTop:2 },
  infoLabel: { display:'block', fontSize:'0.88rem', fontWeight:700, color:'#1e293b', marginBottom:3 },
  infoValue: { fontSize:'0.88rem', color:'#64748b' },
  formBox: { flex:1.4, minWidth:300, background:'#fff', borderRadius:16, padding:36, boxShadow:'0 4px 24px rgba(0,0,0,0.08)' },
  formTitle: { fontSize:'1.3rem', fontWeight:700, marginBottom:24 },
  success: { background:'#f0fdf4', color:'#16a34a', border:'1px solid #bbf7d0', borderRadius:10, padding:'14px 18px', marginBottom:20, fontWeight:500 },
  field: { marginBottom:18 },
  label: { display:'block', fontSize:'0.75rem', fontWeight:600, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.4px', marginBottom:7 },
  input: { width:'100%', padding:'11px 14px', border:'1.5px solid #e2e8f0', borderRadius:8, fontSize:'0.9rem', fontFamily:'inherit', outline:'none', color:'#1e293b' },
  btn: { width:'100%', padding:14, background:'linear-gradient(135deg,#e94560,#c73652)', color:'#fff', border:'none', borderRadius:10, fontSize:'1rem', fontWeight:600, cursor:'pointer', boxShadow:'0 4px 14px rgba(233,69,96,0.35)' },
}
