import { useSyncExternalStore } from 'react'
import { products as seed } from './data.js'

const KEY = 'bescool_products_v1'
const AUTH = 'bescool_admin_auth'
export const ADMIN_PASSWORD = 'admin123' // đổi mật khẩu tại đây (chỉ bảo vệ phía trình duyệt)

const load = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (Array.isArray(s)) return s
  } catch {}
  return seed
}

let state = load()
const subs = new Set()
const set = (next) => {
  state = next
  localStorage.setItem(KEY, JSON.stringify(state))
  subs.forEach((f) => f())
}

export const useProducts = () =>
  useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => state)

export const saveProduct = (p) => {
  if (p.id) set(state.map((x) => (x.id === p.id ? p : x)))
  else set([...state, { ...p, id: Date.now() }])
}
export const deleteProduct = (id) => set(state.filter((x) => x.id !== id))
export const resetProducts = () => set(seed)
export const importProducts = (arr) => { if (Array.isArray(arr)) set(arr) }

export const isAuthed = () => sessionStorage.getItem(AUTH) === '1'
export const login = (pw) => {
  if (pw === ADMIN_PASSWORD) { sessionStorage.setItem(AUTH, '1'); return true }
  return false
}
export const logout = () => sessionStorage.removeItem(AUTH)
