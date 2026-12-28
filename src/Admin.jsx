import { useState } from 'react'
import Icon from './Icon.jsx'
import {
  useProducts, useSite,
  saveProduct, deleteProduct,
  updateSite, resetAll,
  isAuthed, login, logout,
} from './store.js'

const ICON_OPTIONS = [
  ['condenser', 'Dàn ngưng tụ'],
  ['fan', 'Quạt / Dàn nóng'],
  ['drop', 'Giọt nước / Dàn lạnh'],
  ['chip', 'Chip / Máy nén'],
  ['shield', 'Khiên bảo vệ'],
  ['tool', 'Dụng cụ kỹ thuật'],
  ['truck', 'Xe giao hàng'],
  ['message', 'Tin nhắn hỗ trợ'],
]

const toDataUrl = (file, maxSize = 1200) =>
  new Promise((res, rej) => {
    const r = new FileReader()
    r.onerror = rej
    r.onload = () => {
      const im = new Image()
      im.onerror = rej
      im.onload = () => {
        const s = Math.min(1, maxSize / Math.max(im.width, im.height))
        const c = document.createElement('canvas')
        c.width = Math.round(im.width * s)
        c.height = Math.round(im.height * s)
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height)
        res(c.toDataURL('image/jpeg', 0.84))
      }
      im.src = r.result
    }
    r.readAsDataURL(file)
  })

function IconPicker({ value, onChange }) {
  return (
    <div className="adm-icon-picker" role="radiogroup" aria-label="Chọn icon">
      {ICON_OPTIONS.map(([name, label]) => (
        <button
          key={name}
          type="button"
          title={label}
          aria-label={label}
          aria-checked={value === name}
          role="radio"
          className={value === name ? 'adm-icon-opt on' : 'adm-icon-opt'}
          onClick={() => onChange(name)}
        >
          <Icon name={name} size={18} />
        </button>
      ))}
    </div>
  )
}

function ImageField({ label = 'Hình ảnh', value, onChange, maxSize = 1000 }) {
  const isData = typeof value === 'string' && value.startsWith('data:')
  return (
    <div className="adm-img-field">
      <label>{label} (URL)
        <input
          value={isData ? '' : (value || '')}
          placeholder={isData ? 'Đang dùng ảnh tải từ máy (nhập URL mới để thay)' : 'https://...'}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
      <div className="adm-img-row">
        <label className="btn small">
          Tải ảnh từ máy
          <input
            hidden
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (file) onChange(await toDataUrl(file, maxSize))
              e.target.value = ''
            }}
          />
        </label>
        {value && <button type="button" className="btn small danger" onClick={() => onChange('')}>Xóa ảnh</button>}
      </div>
      {value && <img className="adm-prev" src={value} alt="Xem trước" />}
    </div>
  )
}

function Login({ onOk }) {
  const [err, setErr] = useState(false)
  return (
    <div className="adm-login">
      <form onSubmit={(e) => { e.preventDefault(); login(new FormData(e.target).get('pw')) ? onOk() : setErr(true) }}>
        <h2>Đăng nhập quản trị</h2>
        <p className="adm-sub">Chỉnh sửa sản phẩm, hình ảnh và toàn bộ thông số website.</p>
        <input name="pw" type="password" placeholder="Mật khẩu" autoFocus />
        {err && <p className="err">Sai mật khẩu</p>}
        <button className="btn primary">Đăng nhập</button>
        <a className="adm-back" href="#top">← Về trang chủ</a>
      </form>
    </div>
  )
}

function ProductEditor({ item, categories, onClose, onSaved }) {
  const [f, setF] = useState(item)
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    saveProduct({ ...f, name: f.name.trim(), brand: f.brand.trim(), hp: f.hp.trim() })
    onSaved('Đã lưu sản phẩm.')
    onClose()
  }
  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal adm-form" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <button type="button" className="close" onClick={onClose} aria-label="Đóng">✕</button>
        <h2 style={{ gridColumn: '1/-1', margin: 0 }}>{f.id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
        <div className="adm-col">
          <label>Tên sản phẩm *<input required value={f.name} onChange={up('name')} /></label>
          <label>Danh mục
            <select value={f.category} onChange={up('category')}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>Thương hiệu<input value={f.brand} onChange={up('brand')} placeholder="Bescool, Copeland..." /></label>
          <label>Công suất<input value={f.hp} onChange={up('hp')} placeholder="5HP, 3-8HP..." /></label>
          <label>Giá tham khảo (tùy chọn)<input value={f.price || ''} onChange={up('price')} placeholder="Để trống nếu liên hệ" /></label>
          <label>Mô tả<textarea rows="3" value={f.desc || ''} onChange={up('desc')} /></label>
        </div>
        <div className="adm-col">
          <ImageField label="Ảnh sản phẩm" value={f.img} onChange={(img) => setF({ ...f, img })} maxSize={900} />
          <button className="btn primary" type="submit">Lưu sản phẩm</button>
        </div>
      </form>
    </div>
  )
}

function ProductsTab({ products, categories, notify }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [edit, setEdit] = useState(null)
  const empty = { name: '', category: categories[0]?.id || '', brand: '', hp: '', price: '', desc: '', img: '', url: '' }
  const list = products.filter((p) =>
    (cat === 'all' || p.category === cat) &&
    (p.name.toLowerCase().includes(q.toLowerCase()) || (p.brand || '').toLowerCase().includes(q.toLowerCase()))
  )

  return (
    <>
      <div className="adm-tools">
        <input placeholder="Tìm theo tên hoặc thương hiệu..." value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">Mọi danh mục</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button className="btn primary" onClick={() => setEdit(empty)}>+ Thêm sản phẩm</button>
      </div>
      <div className="adm-table">
        <table>
          <thead><tr><th>Ảnh</th><th>Tên sản phẩm</th><th>Danh mục</th><th>Thương hiệu</th><th>Công suất</th><th>Giá</th><th></th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td><img src={p.img} alt="" /></td>
                <td><b>{p.name}</b></td>
                <td>{categories.find((c) => c.id === p.category)?.name || '—'}</td>
                <td>{p.brand || '—'}</td>
                <td>{p.hp || '—'}</td>
                <td>{p.price || '—'}</td>
                <td className="nw">
                  <button className="btn small" onClick={() => setEdit(p)}>Sửa</button>{' '}
                  <button className="btn small danger" onClick={() => { if (confirm(`Xóa "${p.name}"?`)) { deleteProduct(p.id); notify('Đã xóa sản phẩm.') } }}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="empty">Không có sản phẩm phù hợp.</p>}
      </div>
      {edit && <ProductEditor item={edit} categories={categories} onClose={() => setEdit(null)} onSaved={notify} />}
    </>
  )
}

function BannersTab({ site, notify }) {
  const [banners, setBanners] = useState(site.banners)
  const [seconds, setSeconds] = useState(site.slideSeconds)

  const move = (idx, dir) => {
    const next = [...banners]
    const to = idx + dir
    if (to < 0 || to >= next.length) return
    ;[next[idx], next[to]] = [next[to], next[idx]]
    setBanners(next)
  }

  const save = () => {
    updateSite({
      banners: banners.filter((b) => b.img?.trim()),
      slideSeconds: Math.max(1, Math.min(20, Number(seconds) || 3)),
    })
    notify('Đã lưu cài đặt Banner & Slider.')
  }

  return (
    <div className="adm-panel">
      <div className="adm-row-between">
        <label className="adm-inline">
          Thời gian tự chuyển ảnh (giây):
          <input type="number" min="1" max="20" step="0.5" value={seconds} onChange={(e) => setSeconds(e.target.value)} />
        </label>
        <div className="adm-actions">
          <button className="btn small" onClick={() => setBanners([...banners, { id: Date.now(), img: '' }])}>+ Thêm banner</button>
          <button className="btn primary" onClick={save}>Lưu Banner</button>
        </div>
      </div>
      <div className="adm-banner-grid">
        {banners.map((b, i) => (
          <div className="adm-card" key={b.id || i}>
            <div className="adm-row-between">
              <b>Banner #{i + 1}</b>
              <div className="adm-actions">
                <button className="btn small" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Lên">↑</button>
                <button className="btn small" disabled={i === banners.length - 1} onClick={() => move(i, 1)} aria-label="Xuống">↓</button>
                <button className="btn small danger" onClick={() => setBanners(banners.filter((_, k) => k !== i))}>Xóa</button>
              </div>
            </div>
            <ImageField
              label="Ảnh banner"
              value={b.img}
              maxSize={1400}
              onChange={(img) => setBanners(banners.map((x, k) => (k === i ? { ...x, img } : x)))}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

function CompanyTab({ site, notify }) {
  const [c, setC] = useState(site.company)
  const up = (k) => (e) => setC({ ...c, [k]: e.target.value })
  const save = (e) => {
    e.preventDefault()
    updateSite({ company: c })
    notify('Đã lưu thông tin công ty.')
  }
  return (
    <form className="adm-panel adm-grid-2" onSubmit={save}>
      <div className="adm-col">
        <label>Tên thương hiệu (header/tab)<input value={c.brandName || ''} onChange={up('brandName')} /></label>
        <label>Tên ngắn công ty<input value={c.name || ''} onChange={up('name')} /></label>
        <label>Tên đầy đủ (footer)<input value={c.fullName || ''} onChange={up('fullName')} /></label>
        <label>Địa chỉ<input value={c.address || ''} onChange={up('address')} /></label>
        <label>Số điện thoại (để gọi, không dấu)<input value={c.phone || ''} onChange={up('phone')} /></label>
        <label>Số điện thoại hiển thị<input value={c.phoneText || ''} onChange={up('phoneText')} /></label>
      </div>
      <div className="adm-col">
        <label>Email<input type="email" value={c.email || ''} onChange={up('email')} /></label>
        <label>Link Facebook<input value={c.facebook || ''} onChange={up('facebook')} /></label>
        <label>Link nhúng Google Maps (tùy chọn — để trống sẽ tự lấy theo địa chỉ)
          <input value={c.mapEmbedUrl || ''} onChange={up('mapEmbedUrl')} placeholder="https://maps.google.com/maps?q=..." />
        </label>
        <ImageField label="Logo / Favicon" value={c.logo} maxSize={512} onChange={(logo) => setC({ ...c, logo })} />
        <button className="btn primary" type="submit">Lưu thông tin công ty</button>
      </div>
    </form>
  )
}

function HomeContentTab({ site, notify }) {
  const [hero, setHero] = useState(site.hero)
  const [about, setAbout] = useState(site.about)

  const save = (e) => {
    e.preventDefault()
    updateSite({ hero, about })
    notify('Đã lưu nội dung trang chủ.')
  }

  return (
    <form className="adm-panel" onSubmit={save}>
      <div className="adm-grid-2">
        <div className="adm-col">
          <h3>Phần Hero (đầu trang)</h3>
          <label>Nhãn nhỏ (badge)<input value={hero.badge} onChange={(e) => setHero({ ...hero, badge: e.target.value })} /></label>
          <label>Tiêu đề chính<input value={hero.title} onChange={(e) => setHero({ ...hero, title: e.target.value })} /></label>
          <label>Từ khóa nhấn mạnh (màu vàng)<input value={hero.titleHighlight} onChange={(e) => setHero({ ...hero, titleHighlight: e.target.value })} /></label>
          <label>Mô tả ngắn<textarea rows="3" value={hero.subtitle} onChange={(e) => setHero({ ...hero, subtitle: e.target.value })} /></label>
          <h4>3 ô thống kê nổi bật</h4>
          {hero.stats.map((st, i) => (
            <div className="adm-inline-2" key={i}>
              <input value={st.value} placeholder="Số/chữ nổi bật" onChange={(e) => setHero({ ...hero, stats: hero.stats.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)) })} />
              <input value={st.label} placeholder="Nhãn mô tả" onChange={(e) => setHero({ ...hero, stats: hero.stats.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)) })} />
            </div>
          ))}
        </div>

        <div className="adm-col">
          <h3>Phần "Vì sao chọn"</h3>
          <label>Nhãn nhỏ (eyebrow)<input value={about.eyebrow} onChange={(e) => setAbout({ ...about, eyebrow: e.target.value })} /></label>
          <label>Tiêu đề mục<input value={about.title} onChange={(e) => setAbout({ ...about, title: e.target.value })} /></label>
          <h4>4 thẻ cam kết</h4>
          {about.items.map((it, i) => (
            <div className="adm-mini-card" key={i}>
              <input value={it.title} placeholder="Tiêu đề" onChange={(e) => setAbout({ ...about, items: about.items.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)) })} />
              <IconPicker value={it.icon} onChange={(icon) => setAbout({ ...about, items: about.items.map((x, k) => (k === i ? { ...x, icon } : x)) })} />
              <input value={it.desc} placeholder="Mô tả" onChange={(e) => setAbout({ ...about, items: about.items.map((x, k) => (k === i ? { ...x, desc: e.target.value } : x)) })} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ marginTop: 20 }}>
        <button className="btn primary" type="submit">Lưu nội dung trang chủ</button>
      </div>
    </form>
  )
}

function CategoriesTab({ site, notify }) {
  const [cats, setCats] = useState(site.categories)

  const save = () => {
    updateSite({ categories: cats.filter((c) => c.name.trim()) })
    notify('Đã lưu danh mục sản phẩm.')
  }

  return (
    <div className="adm-panel">
      <div className="adm-row-between">
        <h3 style={{ margin: 0 }}>Danh sách danh mục</h3>
        <div className="adm-actions">
          <button
            className="btn small"
            onClick={() => setCats([...cats, { id: `cat-${Date.now()}`, name: 'Danh mục mới', icon: 'condenser', sub: [] }])}
          >
            + Thêm danh mục
          </button>
          <button className="btn primary" onClick={save}>Lưu danh mục</button>
        </div>
      </div>
      <div className="adm-banner-grid">
        {cats.map((c, i) => (
          <div className="adm-card" key={c.id}>
            <div className="adm-row-between">
              <span className="adm-cat-preview"><Icon name={c.icon} size={20} /> <b>{c.name}</b></span>
              <button className="btn small danger" disabled={cats.length <= 1} onClick={() => setCats(cats.filter((_, k) => k !== i))}>Xóa</button>
            </div>
            <label>Tên danh mục
              <input value={c.name} onChange={(e) => setCats(cats.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} />
            </label>
            <label>Icon</label>
            <IconPicker value={c.icon} onChange={(icon) => setCats(cats.map((x, k) => (k === i ? { ...x, icon } : x)))} />
            <label>Mục con (cách nhau bởi dấu phẩy)
              <input
                value={(c.sub || []).join(', ')}
                onChange={(e) => setCats(cats.map((x, k) => (k === i ? { ...x, sub: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) } : x)))}
              />
            </label>
          </div>
        ))}
      </div>
    </div>
  )
}

const TABS = [
  ['products', 'Sản phẩm'],
  ['banners', 'Banner & Slider'],
  ['company', 'Thông tin công ty'],
  ['home', 'Nội dung trang chủ'],
  ['categories', 'Danh mục'],
]

export default function Admin() {
  const [ok, setOk] = useState(isAuthed())
  const [tab, setTab] = useState('products')
  const [toast, setToast] = useState('')
  const products = useProducts()
  const site = useSite()

  const notify = (msg) => {
    setToast(msg)
    setTimeout(() => setToast((t) => (t === msg ? '' : t)), 2800)
  }

  if (!ok) return <Login onOk={() => setOk(true)} />

  return (
    <div className="adm">
      <div className="adm-bar">
        <div>
          <h1>Quản trị website <small>({products.length} sản phẩm)</small></h1>
          <p className="adm-note" style={{ margin: '4px 0 0' }}>Mọi thay đổi hiển thị ngay trên trang chủ và lưu trong trình duyệt (localStorage).</p>
        </div>
        <div className="adm-actions">
          <a className="btn small primary" href="#top">Xem website</a>
          <button className="btn small" onClick={() => { if (confirm('Khôi phục TOÀN BỘ dữ liệu và cài đặt mặc định?')) { resetAll(); notify('Đã khôi phục mặc định.') } }}>Khôi phục</button>
          <button className="btn small" onClick={() => { logout(); setOk(false) }}>Đăng xuất</button>
        </div>
      </div>

      <nav className="adm-tabs" aria-label="Mục quản trị">
        {TABS.map(([id, label]) => (
          <button key={id} className={tab === id ? 'adm-tab on' : 'adm-tab'} onClick={() => setTab(id)}>{label}</button>
        ))}
      </nav>

      {tab === 'products' && <ProductsTab products={products} categories={site.categories} notify={notify} />}
      {tab === 'banners' && <BannersTab key={site.banners.length + '-' + site.slideSeconds} site={site} notify={notify} />}
      {tab === 'company' && <CompanyTab site={site} notify={notify} />}
      {tab === 'home' && <HomeContentTab site={site} notify={notify} />}
      {tab === 'categories' && <CategoriesTab key={site.categories.length} site={site} notify={notify} />}

      {toast && <div className="adm-toast">{toast}</div>}
    </div>
  )
}
