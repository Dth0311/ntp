import { useEffect, useMemo, useRef, useState } from 'react'
import { banners, categories, company } from './data.js'
import Icon from './Icon.jsx'
import Admin from './Admin.jsx'
import { useProducts } from './store.js'

function Header({ query, setQuery, onNav, cartCount }) {
  const [open, setOpen] = useState(false)
  const go = (id) => { setOpen(false); onNav(id) }
  return (
    <header className="header">
      <div className="topbar">
        <div className="container topbar-in">
          <span><Icon name="pin" size={14} /> {company.address}</span>
          <a href={`tel:${company.phone}`}><Icon name="phone" size={14} /> Hỗ trợ: {company.phoneText}</a>
        </div>
      </div>
      <div className="container nav">
        <a className="brand" href="#top" onClick={() => go('top')}>
          <img src={company.logo} alt="BesCool" />
          <div><b>BesCool</b><small>{company.name}</small></div>
        </a>
        <nav className={open ? 'menu open' : 'menu'}>
          <a href="#top" onClick={() => go('top')}>Trang chủ</a>
          <a href="#products" onClick={() => go('products')}>Sản phẩm</a>
          <a href="#about" onClick={() => go('about')}>Giới thiệu</a>
          <a href="#contact" onClick={() => go('contact')}>Liên hệ</a>
        </nav>
        <div className="search">
          <input value={query} placeholder="Tìm sản phẩm..." onChange={(e) => { setQuery(e.target.value); onNav('products', true) }} />
        </div>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>
    </header>
  )
}

function Slider() {
  const n = banners.length
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [drag, setDrag] = useState(0)
  const startX = useRef(null)
  const go = (k) => setI(((k % n) + n) % n)

  useEffect(() => { banners.forEach((b) => { new Image().src = b.img }) }, [])
  useEffect(() => {
    if (paused) return
    const t = setTimeout(() => go(i + 1), 5000)
    return () => clearTimeout(t)
  }, [i, paused])

  const down = (e) => { startX.current = e.clientX; setPaused(true); e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { if (startX.current !== null) setDrag(e.clientX - startX.current) }
  const up = () => {
    if (startX.current === null) return
    if (drag < -50) go(i + 1); else if (drag > 50) go(i - 1)
    startX.current = null; setDrag(0); setPaused(false)
  }

  return (
    <div className="slider" onMouseEnter={() => setPaused(true)} onMouseLeave={() => startX.current === null && setPaused(false)}>
      <div
        className={drag ? 'track dragging' : 'track'}
        style={{ transform: `translate3d(calc(${-i * 100}% + ${drag}px),0,0)` }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      >
        {banners.map((b, k) => (
          <div className="slide" key={k}>
            <img src={b.img} alt="" draggable="false" />
          </div>
        ))}
      </div>
      <button className="arrow prev" onClick={() => go(i - 1)} aria-label="Trước">‹</button>
      <button className="arrow next" onClick={() => go(i + 1)} aria-label="Sau">›</button>
      <div className="dots">
        {banners.map((_, k) => (
          <button key={k} className={k === i ? 'on' : ''} onClick={() => go(k)} aria-label={`Slide ${k + 1}`}>
            {k === i && !paused && <i key={i} />}
          </button>
        ))}
      </div>
    </div>
  )
}

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

function Hero() {
  return (
    <section className="hero" id="top">
      <span className="hero-corner tl" aria-hidden="true" />
      <span className="hero-corner tr" aria-hidden="true" />
      <span className="hero-corner bl" aria-hidden="true" />
      <span className="hero-corner br" aria-hidden="true" />
      <div className="container hero-in">
        <div className="hero-text">
          <span className="badge">Giải pháp kho lạnh chuyên nghiệp</span>
          <h1>Thiết bị điện lạnh công nghiệp <em>chính hãng</em></h1>
          <p>Dàn nóng, dàn lạnh, cụm máy nén Bescool, Copeland, Donpos, Invotech… Tư vấn, lắp đặt và bảo hành tận nơi.</p>
          <div className="actions">
            <a className="btn primary" href="#products">Xem sản phẩm</a>
            <a className="btn ghost hero-ghost" href={`tel:${company.phone}`}><Icon name="phone" size={16} /> Gọi {company.phoneText}</a>
          </div>
          <ul className="stats">
            <li><b>100%</b><span>Hàng chính hãng</span></li>
            <li><b>24/7</b><span>Hỗ trợ kỹ thuật</span></li>
            <li><b>Toàn quốc</b><span>Giao hàng</span></li>
          </ul>
        </div>
        <Slider />
      </div>
    </section>
  )
}

function Card({ p, onView, index }) {
  return (
    <article className="card" style={{ '--i': index }} onClick={() => onView(p)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onView(p)}>
      <div className="thumb">
        <img loading="lazy" src={p.img} alt={p.name} />
        <span className="tag">{p.brand}</span>
        {p.hp && <span className="hp-badge">{p.hp}</span>}
        <div className="thumb-overlay">
          <span className="quick-pill">Xem nhanh</span>
        </div>
      </div>
      <div className="card-body">
        <h3>{p.name}</h3>
        <div className="card-meta">
          {p.hp && <span className="hp">Công suất: {p.hp}</span>}
          {p.price && <span className="price">{p.price}</span>}
        </div>
      </div>
    </article>
  )
}

function Modal({ p, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  if (!p) return null
  const cat = categories.find((c) => c.id === p.category)
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Đóng">✕</button>
        <div className="modal-media">
          <img src={p.img} alt={p.name} />
        </div>
        <div className="modal-info">
          <span className="tag static">{cat?.name}</span>
          <h2>{p.name}</h2>
          <div className="modal-specs">
            <div className="spec-box brand-box">
              <span className="spec-label"><Icon name="shield" size={14} /> Thương hiệu</span>
              <strong className="spec-val">{p.brand || '—'}</strong>
            </div>
            {p.hp && (
              <div className="spec-box power-box">
                <span className="spec-label"><Icon name="chip" size={14} /> Công suất</span>
                <strong className="spec-val">{p.hp}</strong>
              </div>
            )}
            {p.price && (
              <div className="spec-box price-box">
                <span className="spec-label">Giá tham khảo</span>
                <strong className="spec-val">{p.price}</strong>
              </div>
            )}
          </div>
          {p.desc && <p className="modal-desc">{p.desc}</p>}
          <p className="modal-note">Liên hệ để được tư vấn cấu hình phù hợp với kho lạnh của bạn.</p>
          <div className="actions">
            <a className="btn primary" href={`tel:${company.phone}`}><Icon name="phone" size={16} /> {company.phoneText}</a>
          </div>
        </div>
      </div>
    </div>
  )
}

function Products({ query }) {
  const products = useProducts()
  const [cat, setCat] = useState('all')
  const [brand, setBrand] = useState('all')
  const [sort, setSort] = useState('default')
  const [view, setView] = useState(null)
  const brands = useMemo(() => [...new Set(products.map((p) => p.brand).filter(Boolean))], [products])
  const list = useMemo(() => {
    let l = products.filter((p) =>
      (cat === 'all' || p.category === cat) &&
      (brand === 'all' || p.brand === brand) &&
      p.name.toLowerCase().includes(query.trim().toLowerCase()))
    if (sort === 'az') l = [...l].sort((a, b) => a.name.localeCompare(b.name, 'vi'))
    return l
  }, [products, cat, brand, sort, query])

  return (
    <section className="section" id="products">
      <div className="container">
        <div className="sec-head reveal"><span className="eyebrow">Danh mục thiết bị</span><h2>Sản phẩm</h2><p>Chọn danh mục để tìm thiết bị phù hợp</p></div>
        <div className="cats">
          <button className={cat === 'all' ? 'chip on' : 'chip'} onClick={() => setCat('all')}>Tất cả</button>
          {categories.map((c) => (
            <button key={c.id} className={cat === c.id ? 'chip on' : 'chip'} onClick={() => setCat(c.id)}><Icon name={c.icon} size={16} /> {c.name}</button>
          ))}
        </div>
        <div className="filters">
          <select value={brand} onChange={(e) => setBrand(e.target.value)}>
            <option value="all">Mọi thương hiệu</option>
            {brands.map((b) => <option key={b}>{b}</option>)}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="default">Mặc định</option>
            <option value="az">Tên A → Z</option>
          </select>
          <span className="count">{list.length} sản phẩm</span>
        </div>
        {list.length ? (
          <div className="grid" key={`${cat}-${brand}-${sort}-${query}`}>
            {list.map((p, idx) => <Card key={p.id} p={p} index={idx} onView={setView} />)}
          </div>
        ) : <p className="empty">Không tìm thấy sản phẩm phù hợp.</p>}
      </div>
      <Modal p={view} onClose={() => setView(null)} />
    </section>
  )
}

function CategoryTiles() {
  const products = useProducts()
  return (
    <section className="section alt tiles-sec">
      <div className="container tiles">
        {categories.map((c, idx) => (
          <a key={c.id} className="tile reveal" style={{ '--d': `${idx * 70}ms` }} href="#products">
            <span className="ico"><Icon name={c.icon} size={28} /></span>
            <h3>{c.name}</h3>
            <small>{c.sub.length ? c.sub.join(' · ') : `${products.filter((p) => p.category === c.id).length} sản phẩm`}</small>
          </a>
        ))}
      </div>
    </section>
  )
}

function About() {
  const items = [
    ['shield', 'Chính hãng', 'Sản phẩm rõ nguồn gốc, bảo hành đầy đủ.'],
    ['tool', 'Kỹ thuật giàu kinh nghiệm', 'Tư vấn, lắp đặt, bảo trì kho lạnh trọn gói.'],
    ['truck', 'Giao hàng nhanh', 'Vận chuyển toàn quốc, đúng hẹn.'],
    ['message', 'Hỗ trợ tận tâm', 'Luôn sẵn sàng qua hotline và Facebook.'],
  ]
  return (
    <section className="section dark-sec" id="about">
      <div className="container">
        <div className="sec-head light reveal"><span className="eyebrow gold">Cam kết chất lượng</span><h2>Vì sao chọn Nam Thuận Phát</h2><p>{company.fullName}</p></div>
        <div className="why">
          {items.map(([i, t, d], idx) => <div key={t} className="why-item reveal" style={{ '--d': `${idx * 80}ms` }}><span><Icon name={i} size={30} /></span><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const [sent, setSent] = useState(false)
  const submit = (e) => {
    e.preventDefault()
    const f = new FormData(e.target)
    const body = `Họ tên: ${f.get('name')}\nSĐT: ${f.get('phone')}\n\n${f.get('msg')}`
    window.location.href = `mailto:${company.email}?subject=${encodeURIComponent('Yêu cầu tư vấn')}&body=${encodeURIComponent(body)}`
    setSent(true)
  }
  return (
    <section className="section" id="contact">
      <div className="container contact">
        <div>
          <div className="sec-head left"><h2>Liên hệ</h2><p>Liên hệ để được tư vấn miễn phí</p></div>
          <ul className="info">
            <li><Icon name="pin" /> {company.address}</li>
            <li><Icon name="phone" /> <a href={`tel:${company.phone}`}>{company.phoneText}</a></li>
            <li><Icon name="mail" /> <a href={`mailto:${company.email}`}>{company.email}</a></li>
            <li><Icon name="facebook" /> <a href={company.facebook} target="_blank" rel="noreferrer">Facebook</a></li>
          </ul>
          <iframe title="Bản đồ" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(company.address)}&output=embed`} />
        </div>
        <form onSubmit={submit}>
          <input name="name" placeholder="Họ và tên" required />
          <input name="phone" placeholder="Số điện thoại" required pattern="[0-9+ .]{8,15}" />
          <textarea name="msg" rows="5" placeholder="Bạn cần tư vấn sản phẩm nào?" required />
          <button className="btn primary" type="submit">Gửi yêu cầu</button>
          {sent && <p className="ok">Đã mở ứng dụng email của bạn để gửi yêu cầu.</p>}
        </form>
      </div>
    </section>
  )
}

export default function App() {
  const [route, setRoute] = useState(location.hash)
  useEffect(() => { const h = () => setRoute(location.hash); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h) }, [])
  if (route.startsWith('#/admin')) return <Admin />
  const [query, setQuery] = useState('')
  useReveal()
  const onNav = (id, instant) => {
    const el = id === 'top' ? document.body : document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' })
  }
  return (
    <>
      <Header query={query} setQuery={setQuery} onNav={onNav} />
      <main>
        <Hero />
        <CategoryTiles />
        <Products query={query} />
        <About />
        <Contact />
      </main>
      <footer className="footer">
        <div className="container">
          <b>{company.fullName}</b>
          <p>{company.address} · Hotline: {company.phoneText} · {company.email}</p>
          <small>© {new Date().getFullYear()} BesCool. Giao diện React dựng lại.</small>
        </div>
      </footer>
      <a className="float-call" href={`tel:${company.phone}`} aria-label="Gọi ngay"><Icon name="phone" size={26} /></a>
    </>
  )
}



