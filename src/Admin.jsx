import { useState } from 'react'
import { categories } from './data.js'
import { useProducts, saveProduct, deleteProduct, resetProducts, importProducts, isAuthed, login, logout } from './store.js'

const empty = { name: '', category: categories[0].id, brand: '', hp: '', price: '', desc: '', img: '', url: '' }

const toDataUrl = (file) =>
  new Promise((res) => {
    const r = new FileReader()
    r.onload = () => {
      const im = new Image()
      im.onload = () => {
        const s = Math.min(1, 800 / Math.max(im.width, im.height))
        const c = document.createElement('canvas')
        c.width = im.width * s; c.height = im.height * s
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height)
        res(c.toDataURL('image/jpeg', 0.82))
      }
      im.src = r.result
    }
    r.readAsDataURL(file)
  })

function Login({ onOk }) {
  const [err, setErr] = useState(false)
  return (
    <div className="adm-login">
      <form onSubmit={(e) => { e.preventDefault(); login(new FormData(e.target).get('pw')) ? onOk() : setErr(true) }}>
        <h2>Đăng nhập quản trị</h2>
        <input name="pw" type="password" placeholder="Mật khẩu" autoFocus />
        {err && <p className="err">Sai mật khẩu</p>}
        <button className="btn primary">Đăng nhập</button>
        <a href="#top">← Về trang chủ</a>
      </form>
    </div>
  )
}

function Editor({ item, onClose }) {
  const [f, setF] = useState(item)
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => { e.preventDefault(); saveProduct({ ...f, name: f.name.trim() }); onClose() }
  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal adm-form" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <button type="button" className="close" onClick={onClose}>✕</button>
        <h2 style={{ gridColumn: '1/-1', margin: 0 }}>{f.id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
        <div className="adm-col">
          <label>Tên sản phẩm *<input required value={f.name} onChange={up('name')} /></label>
          <label>Danh mục
            <select value={f.category} onChange={up('category')}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>Thương hiệu<input value={f.brand} onChange={up('brand')} placeholder="Bescool, Copeland..." /></label>
          <label>Công suất<input value={f.hp} onChange={up('hp')} placeholder="5HP" /></label>
          <label>Giá (tuỳ chọn)<input value={f.price || ''} onChange={up('price')} placeholder="Liên hệ" /></label>
        </div>
        <div className="adm-col">
          <label>Ảnh (URL)<input value={f.img?.startsWith('data:') ? '(ảnh đã tải lên)' : f.img} onChange={up('img')} placeholder="https://..." /></label>
          <label>Hoặc tải ảnh lên
            <input type="file" accept="image/*" onChange={async (e) => e.target.files[0] && setF({ ...f, img: await toDataUrl(e.target.files[0]) })} />
          </label>
          {f.img && <img className="adm-prev" src={f.img} alt="" />}
          <label>Mô tả<textarea rows="3" value={f.desc || ''} onChange={up('desc')} /></label>
          <button className="btn primary">Lưu</button>
        </div>
      </form>
    </div>
  )
}

export default function Admin() {
  const [ok, setOk] = useState(isAuthed())
  const products = useProducts()
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState(null)
  if (!ok) return <Login onOk={() => setOk(true)} />

  const list = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
  const exportJson = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(products, null, 2)], { type: 'application/json' }))
    a.download = 'products.json'; a.click()
  }
  const importJson = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try { importProducts(JSON.parse(await file.text())) } catch { alert('File JSON không hợp lệ') }
    e.target.value = ''
  }

  return (
    <div className="adm">
      <div className="adm-bar">
        <h1>Quản trị sản phẩm <small>({products.length})</small></h1>
        <div className="adm-actions">
          <a className="btn small" href="#top">Xem website</a>
          <button className="btn small" onClick={exportJson}>Xuất JSON</button>
          <label className="btn small">Nhập JSON<input hidden type="file" accept=".json" onChange={importJson} /></label>
          <button className="btn small" onClick={() => confirm('Khôi phục dữ liệu mặc định?') && resetProducts()}>Khôi phục</button>
          <button className="btn small" onClick={() => { logout(); setOk(false) }}>Đăng xuất</button>
        </div>
      </div>
      <div className="adm-tools">
        <input placeholder="Tìm sản phẩm..." value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn primary" onClick={() => setEdit(empty)}>+ Thêm sản phẩm</button>
      </div>
      <div className="adm-table">
        <table>
          <thead><tr><th>Ảnh</th><th>Tên</th><th>Danh mục</th><th>Thương hiệu</th><th>Công suất</th><th>Giá</th><th></th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td><img src={p.img} alt="" /></td>
                <td>{p.name}</td>
                <td>{categories.find((c) => c.id === p.category)?.name}</td>
                <td>{p.brand}</td><td>{p.hp}</td><td>{p.price || '—'}</td>
                <td className="nw">
                  <button className="btn small" onClick={() => setEdit(p)}>Sửa</button>{' '}
                  <button className="btn small danger" onClick={() => confirm(`Xoá "${p.name}"?`) && deleteProduct(p.id)}>Xoá</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="empty">Không có sản phẩm.</p>}
      </div>
      <p className="adm-note">Dữ liệu lưu trong trình duyệt này (localStorage). Dùng "Xuất JSON" để sao lưu.</p>
      {edit && <Editor item={edit} onClose={() => setEdit(null)} />}
    </div>
  )
}
