import { useSyncExternalStore } from 'react'
import { banners as seedBanners, categories as seedCategories, company as seedCompany, products as seedProducts } from './data.js'

const P_KEY = 'bescool_products_v1'
const S_KEY = 'bescool_site_v1'
const AUTH = 'bescool_admin_auth'
export const ADMIN_PASSWORD = 'admin123' // đổi mật khẩu tại đây (chỉ bảo vệ phía trình duyệt)

export const defaultSite = {
  company: {
    brandName: 'BesCool',
    ...seedCompany,
    mapEmbedUrl: '',
  },
  banners: seedBanners.map((b, i) => ({ id: i + 1, ...b })),
  slideSeconds: 3,
  categories: seedCategories,
  hero: {
    badge: 'Giải pháp kho lạnh chuyên nghiệp',
    title: 'Thiết bị điện lạnh công nghiệp',
    titleHighlight: 'chính hãng',
    subtitle: 'Dàn nóng, dàn lạnh, cụm máy nén Bescool, Copeland, Donpos, Invotech… Tư vấn, lắp đặt và bảo hành tận nơi.',
    stats: [
      { value: '100%', label: 'Hàng chính hãng' },
      { value: '24/7', label: 'Hỗ trợ kỹ thuật' },
      { value: 'Toàn quốc', label: 'Giao hàng' },
    ],
  },
  about: {
    eyebrow: 'Cam kết chất lượng',
    title: 'Vì sao chọn Nam Thuận Phát',
    items: [
      { icon: 'shield', title: 'Chính hãng', desc: 'Sản phẩm rõ nguồn gốc, bảo hành đầy đủ.' },
      { icon: 'tool', title: 'Kỹ thuật giàu kinh nghiệm', desc: 'Tư vấn, lắp đặt, bảo trì kho lạnh trọn gói.' },
      { icon: 'truck', title: 'Giao hàng nhanh', desc: 'Vận chuyển toàn quốc, đúng hẹn.' },
      { icon: 'message', title: 'Hỗ trợ tận tâm', desc: 'Luôn sẵn sàng qua hotline và Facebook.' },
    ],
  },
}

const loadJson = (key, fallback) => {
  try {
    const s = JSON.parse(localStorage.getItem(key))
    if (s) return s
  } catch {}
  return fallback
}

const mergeSite = (saved) => {
  if (!saved || typeof saved !== 'object') return defaultSite
  return {
    ...defaultSite,
    ...saved,
    company: { ...defaultSite.company, ...(saved.company || {}) },
    hero: {
      ...defaultSite.hero,
      ...(saved.hero || {}),
      stats: Array.isArray(saved.hero?.stats) && saved.hero.stats.length ? saved.hero.stats : defaultSite.hero.stats,
    },
    about: {
      ...defaultSite.about,
      ...(saved.about || {}),
      items: Array.isArray(saved.about?.items) && saved.about.items.length ? saved.about.items : defaultSite.about.items,
    },
    banners: Array.isArray(saved.banners) ? saved.banners : defaultSite.banners,
    categories: Array.isArray(saved.categories) && saved.categories.length ? saved.categories : defaultSite.categories,
    slideSeconds: Number(saved.slideSeconds) >= 1 ? Number(saved.slideSeconds) : defaultSite.slideSeconds,
  }
}

let productsState = (() => {
  const s = loadJson(P_KEY, null)
  return Array.isArray(s) ? s : seedProducts
})()
let siteState = mergeSite(loadJson(S_KEY, null))

const pSubs = new Set()
const sSubs = new Set()

const setProducts = (next) => {
  productsState = next
  try { localStorage.setItem(P_KEY, JSON.stringify(productsState)) } catch {}
  pSubs.forEach((f) => f())
}

const setSite = (next) => {
  siteState = mergeSite(next)
  try { localStorage.setItem(S_KEY, JSON.stringify(siteState)) } catch {}
  sSubs.forEach((f) => f())
}

export const useProducts = () =>
  useSyncExternalStore((f) => { pSubs.add(f); return () => pSubs.delete(f) }, () => productsState)

export const useSite = () =>
  useSyncExternalStore((f) => { sSubs.add(f); return () => sSubs.delete(f) }, () => siteState)

export const saveProduct = (p) => {
  if (p.id) setProducts(productsState.map((x) => (x.id === p.id ? p : x)))
  else setProducts([...productsState, { ...p, id: Date.now() }])
}
export const deleteProduct = (id) => setProducts(productsState.filter((x) => x.id !== id))
export const resetProducts = () => setProducts(seedProducts)
export const importProducts = (arr) => { if (Array.isArray(arr)) setProducts(arr) }

export const updateSite = (patch) => {
  if (typeof patch === 'function') setSite(patch(siteState))
  else setSite({ ...siteState, ...patch })
}
export const resetSite = () => setSite(defaultSite)

export const getBackupData = () => ({ version: 2, products: productsState, site: siteState })
export const restoreBackupData = (data) => {
  if (Array.isArray(data)) {
    setProducts(data)
    return 'Đã nhập danh sách sản phẩm.'
  }
  if (data && typeof data === 'object') {
    if (Array.isArray(data.products)) setProducts(data.products)
    if (data.site && typeof data.site === 'object') setSite(data.site)
    return 'Đã nhập toàn bộ cấu hình và sản phẩm.'
  }
  throw new Error('Invalid JSON')
}
export const resetAll = () => {
  resetProducts()
  resetSite()
}

export const isAuthed = () => sessionStorage.getItem(AUTH) === '1'
export const login = (pw) => {
  if (pw === ADMIN_PASSWORD) { sessionStorage.setItem(AUTH, '1'); return true }
  return false
}
export const logout = () => sessionStorage.removeItem(AUTH)
