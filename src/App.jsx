import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import Admin from './Admin.jsx'
import { useProducts, useSite } from './store.js'

function Header({ company, query, setQuery, onNav }) {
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
          <img src={company.logo} alt={company.brandName || 'BesCool'} />
          <div><b>{company.brandName || 'BesCool'}</b><small>{company.name}</small></div>
        </a>
        <nav className={open ? 'menu open' : 'menu'}>
          <a href="#top" onClick={() => go('top')}>Trang chủ</a>
          <a href="#products" onClick={() => go('products')}>Sản phẩm</a>
          <a href="#about" onClick={() => go('about')}>Giới thiệu</a>
          <a href="#contact" onClick={() => go('contact')}>Liên hệ</a>
          <a className="menu-admin" href="#/admin" onClick={() => setOpen(false)}>Quản trị</a>
        </nav>
        <div className="search">
          <input value={query} placeholder="Tìm sản phẩm..." onChange={(e) => { setQuery(e.target.value); onNav('products', true) }} />
        </div>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>
    </header>
  )
}

function Slider({ banners, seconds }) {
  const list = banners.length ? banners : []
  const n = list.length
  const ms = Math.max(1000, (Number(seconds) || 3) * 1000)
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [drag, setDrag] = useState(0)
  const startX = useRef(null)
  const safeI = n ? i % n : 0
  const go = (k) => n && setI(((k % n) + n) % n)

  useEffect(() => { list.forEach((b) => { if (b.img) new Image().src = b.img }) }, [list])
  useEffect(() => {
    if (paused || n <= 1) return
    const t = setTimeout(() => go(safeI + 1), ms)
    return () => clearTimeout(t)
  }, [safeI, paused, n, ms])

  if (!n) return null

  const down = (e) => { startX.current = e.clientX; setPaused(true); e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { if (startX.current !== null) setDrag(e.clientX - startX.current) }
  const up = () => {
    if (startX.current === null) return
    if (drag < -50) go(safeI + 1); else if (drag > 50) go(safeI - 1)
    startX.current = null; setDrag(0); setPaused(false)
  }

  return (
    <div className="slider" onMouseEnter={() => setPaused(true)} onMouseLeave={() => startX.current === null && setPaused(false)}>
      <div
        className={drag ? 'track dragging' : 'track'}
        style={{ transform: `translate3d(calc(${-safeI * 100}% + ${drag}px),0,0)` }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      >
        {list.map((b, k) => (
          <div className="slide" key={b.id || k}>
            <img src={b.img} alt="" draggable="false" />
          </div>
        ))}
      </div>
      {n > 1 && (
        <>
          <button className="arrow prev" onClick={() => go(safeI - 1)} aria-label="Trước">‹</button>
          <button className="arrow next" onClick={() => go(safeI + 1)} aria-label="Sau">›</button>
          <div className="dots">
            {list.map((_, k) => (
              <button key={k} className={k === safeI ? 'on' : ''} onClick={() => go(k)} aria-label={`Slide ${k + 1}`}>
                {k === safeI && !paused && <i key={safeI} style={{ animationDuration: `${ms}ms` }} />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function Hero({ site }) {
  const { hero, company, banners, slideSeconds } = site
  return (
    <section className="hero" id="top">
      <span className="hero-corner tl" aria-hidden="true" />
      <span className="hero-corner tr" aria-hidden="true" />
      <span className="hero-corner bl" aria-hidden="true" />
      <span className="hero-corner br" aria-hidden="true" />
      <div className="container hero-wrap">
        <div className="hero-in">
          <div className="hero-text">
            {hero.badge && <span className="badge">{hero.badge}</span>}
            <h1>{hero.title} {hero.titleHighlight && <em>{hero.titleHighlight}</em>}</h1>
            <p>{hero.subtitle}</p>
            <div className="actions">
              <a className="btn primary" href="#products">Xem sản phẩm</a>
              <a className="btn ghost hero-ghost" href={`tel:${company.phone}`}><Icon name="phone" size={16} /> Gọi {company.phoneText}</a>
            </div>
          </div>
          <div className="hero-media">
            <Slider banners={banners} seconds={slideSeconds} />
          </div>
        </div>
        <ul className="stats">
          {hero.stats.map((st, idx) => (
            <li key={idx}><b>{st.value}</b><span>{st.label}</span></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Card({ p, onView, index }) {
  return (
    <article className="card" style={{ '--i': index }} onClick={() => onView(p)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onView(p)}>
      <div className="thumb">
        <img loading="lazy" src={p.img} alt={p.name} />
        {p.brand && <span className="tag">{p.brand}</span>}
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

function Modal({ p, categories, company, onClose }) {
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
          {cat && <span className="tag static">{cat.name}</span>}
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

const PAGE_SIZES = [8, 12, 16, 0]

function Products({ query, site }) {
  const products = useProducts()
  const { categories, company } = site
  const [cat, setCat] = useState('all')
  const [brand, setBrand] = useState('all')
  const [perPage, setPerPage] = useState(8)
  const [page, setPage] = useState(1)
  const [view, setView] = useState(null)
  const brands = useMemo(() => [...new Set(products.map((p) => p.brand).filter(Boolean))], [products])
  const list = useMemo(() => (
    products.filter((p) =>
      (cat === 'all' || p.category === cat) &&
      (brand === 'all' || p.brand === brand) &&
      p.name.toLowerCase().includes(query.trim().toLowerCase()))
  ), [products, cat, brand, query])

  const effectiveSize = perPage > 0 ? perPage : Math.max(1, list.length)
  const totalPages = Math.max(1, Math.ceil(list.length / effectiveSize))
  const safePage = Math.min(page, totalPages)
  const pageItems = useMemo(
    () => (perPage > 0 ? list.slice((safePage - 1) * perPage, safePage * perPage) : list),
    [list, safePage, perPage]
  )

  useEffect(() => { setPage(1) }, [cat, brand, query, perPage])

  const goPage = (p) => {
    const next = Math.max(1, Math.min(totalPages, p))
    setPage(next)
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
  }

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
          <select value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Lọc theo thương hiệu">
            <option value="all">Mọi thương hiệu</option>
            {brands.map((b) => <option key={b}>{b}</option>)}
          </select>
          <select value={perPage} onChange={(e) => setPerPage(Number(e.target.value))} aria-label="Số sản phẩm mỗi trang">
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>{n > 0 ? `${n} / trang` : 'Hiển thị tất cả'}</option>
            ))}
          </select>
          <span className="count">{list.length} sản phẩm{totalPages > 1 ? ` · Trang ${safePage}/${totalPages}` : ''}</span>
        </div>
        {pageItems.length ? (
          <>
            <div className="grid" key={`${cat}-${brand}-${query}-${safePage}`}>
              {pageItems.map((p, idx) => <Card key={p.id} p={p} index={idx} onView={setView} />)}
            </div>
            {totalPages > 1 && (
              <nav className="pagination" aria-label="Phân trang sản phẩm">
                <button className="pg-btn" disabled={safePage === 1} onClick={() => goPage(safePage - 1)} aria-label="Trang trước">‹</button>
                {Array.from({ length: totalPages }, (_, k) => k + 1).map((n) => (
                  <button key={n} className={n === safePage ? 'pg-btn on' : 'pg-btn'} onClick={() => goPage(n)} aria-current={n === safePage ? 'page' : undefined}>
                    {n}
                  </button>
                ))}
                <button className="pg-btn" disabled={safePage === totalPages} onClick={() => goPage(safePage + 1)} aria-label="Trang sau">›</button>
              </nav>
            )}
          </>
        ) : <p className="empty">Không tìm thấy sản phẩm phù hợp.</p>}
      </div>
      <Modal p={view} categories={categories} company={company} onClose={() => setView(null)} />
    </section>
  )
}

function CategoryTiles({ categories }) {
  const products = useProducts()
  return (
    <section className="section alt tiles-sec">
      <div className="container tiles">
        {categories.map((c, idx) => (
          <a key={c.id} className="tile reveal" style={{ '--d': `${idx * 70}ms` }} href="#products">
            <span className="ico"><Icon name={c.icon} size={28} /></span>
            <h3>{c.name}</h3>
            <small>{c.sub?.length ? c.sub.join(' · ') : `${products.filter((p) => p.category === c.id).length} sản phẩm`}</small>
          </a>
        ))}
      </div>
    </section>
  )
}

function About({ about, company }) {
  return (
    <section className="section dark-sec" id="about">
      <div className="container">
        <div className="sec-head light reveal">
          {about.eyebrow && <span className="eyebrow gold">{about.eyebrow}</span>}
          <h2>{about.title}</h2>
          <p>{company.fullName}</p>
        </div>
        <div className="why">
          {about.items.map((it, idx) => (
            <div key={idx} className="why-item reveal" style={{ '--d': `${idx * 80}ms` }}>
              <span><Icon name={it.icon} size={30} /></span>
              <h3>{it.title}</h3>
              <p>{it.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact({ company }) {
  const mapUrl = company.mapEmbedUrl?.trim()
    ? company.mapEmbedUrl.trim()
    : `https://maps.google.com/maps?q=${encodeURIComponent(company.address)}&output=embed`
  return (
    <section className="section" id="contact">
      <div className="container contact">
        <div className="contact-info">
          <div className="sec-head left reveal">
            <span className="eyebrow">Hỗ trợ & chỉ đường</span>
            <h2>Liên hệ</h2>
            <p>Liên hệ để được tư vấn miễn phí</p>
          </div>
          <ul className="info reveal">
            <li><span className="info-ico"><Icon name="pin" /></span><div><small>Địa chỉ</small><span>{company.address}</span></div></li>
            <li><span className="info-ico"><Icon name="phone" /></span><div><small>Hotline</small><a href={`tel:${company.phone}`}>{company.phoneText}</a></div></li>
            <li><span className="info-ico"><Icon name="mail" /></span><div><small>Email</small><a href={`mailto:${company.email}`}>{company.email}</a></div></li>
            <li><span className="info-ico"><Icon name="facebook" /></span><div><small>Mạng xã hội</small><a href={company.facebook} target="_blank" rel="noreferrer">Facebook {company.brandName || 'BesCool'}</a></div></li>
          </ul>
        </div>
        <div className="contact-map reveal">
          <iframe title="Bản đồ" loading="lazy" src={mapUrl} />
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [route, setRoute] = useState(location.hash)
  const [query, setQuery] = useState('')
  const site = useSite()
  const isAdmin = route.startsWith('#/admin')

  useEffect(() => {
    const h = () => setRoute(location.hash)
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])

  useEffect(() => {
    document.title = `${site.company.brandName || 'BesCool'} - ${site.company.name}`
    const icon = document.querySelector('link[rel="icon"]')
    if (icon && site.company.logo) icon.href = site.company.logo
  }, [site.company.brandName, site.company.name, site.company.logo])

  useEffect(() => {
    if (isAdmin) return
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
  }, [isAdmin, site.categories.length])

  if (isAdmin) return <Admin />

  const onNav = (id, instant) => {
    const el = id === 'top' ? document.body : document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' })
  }

  return (
    <>
      <Header company={site.company} query={query} setQuery={setQuery} onNav={onNav} />
      <main>
        <Hero site={site} />
        <CategoryTiles categories={site.categories} />
        <Products query={query} site={site} />
        <About about={site.about} company={site.company} />
        <Contact company={site.company} />
      </main>
      <footer className="footer">
        <div className="container">
          <b>{site.company.fullName}</b>
          <p>{site.company.address} · Hotline: {site.company.phoneText} · {site.company.email}</p>
          <small>© {new Date().getFullYear()} {site.company.brandName || 'BesCool'}.</small>
        </div>
      </footer>
      <a className="float-call" href={`tel:${site.company.phone}`} aria-label="Gọi ngay"><Icon name="phone" size={26} /></a>
    </>
  )
}
