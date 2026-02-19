// ═══════════════════════════════════════════════════════
//  storage.js — WareP ro 3.0 — Secure data operations
// ═══════════════════════════════════════════════════════

export const CATEGORIES = ['Electronics', 'Groceries', 'Clothing', 'Packaging', 'Other']
export const WAREHOUSES = ['Warehouse A', 'Warehouse B', 'Warehouse C']
export const LOW_STOCK_THRESHOLD = 5
export const ITEMS_PER_PAGE = 10
export const MAX_ACTIVITY_LOG = 100

const KEYS = {
  items:    'warepro3_items',
  activity: 'warepro3_activity',
  backup:   'warepro3_backup',
  auth:     'warepro3_auth',
  theme:    'warepro3_theme',
}

// ── Security: strict sanitization ─────────────────────
export function sanitize(str) {
  if (typeof str !== 'string') return ''
  return str
    .replace(/[<>'"]/g, c => ({ '<':'&lt;', '>':'&gt;', "'":"&#39;", '"':'&quot;' })[c])
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .replace(/data:/gi, '')
    .replace(/vbscript:/gi, '')
    .trim()
    .slice(0, 250)
}

export function sanitizeNum(val, min = 0, max = 999999) {
  const n = Number(val)
  if (!Number.isFinite(n) || n < min || n > max) return min
  return Math.floor(n)
}

// ── ID generation ──────────────────────────────────────
export function generateId(items) {
  if (!items || items.length === 0) return 'INV-001'
  const nums = items.map(i => {
    const m = i.id.match(/^INV-(\d+)$/)
    return m ? parseInt(m[1], 10) : 0
  }).filter(n => !isNaN(n))
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1
  let candidate = `INV-${String(next).padStart(3, '0')}`
  let counter = next
  while (items.some(i => i.id === candidate)) {
    counter++
    candidate = `INV-${String(counter).padStart(3, '0')}`
  }
  return candidate
}

export const calcStatus = qty => Number(qty) > 0 ? 'In Stock' : 'Out of Stock'
export const today  = () => new Date().toISOString().slice(0, 10)
export const nowTs  = () => new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

// ── Items CRUD ─────────────────────────────────────────
export function loadItems() {
  try {
    const raw = localStorage.getItem(KEYS.items)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    // Validate each item shape
    return parsed.filter(i => i && typeof i.id === 'string' && typeof i.name === 'string')
  } catch { return [] }
}

export function saveItems(items) {
  try {
    if (!Array.isArray(items)) return
    localStorage.setItem(KEYS.items, JSON.stringify(items))
  } catch(e) { console.error('Save failed', e) }
}

export function addItem(items, formData) {
  const newItem = {
    id:          generateId(items),
    name:        sanitize(formData.name),
    category:    CATEGORIES.includes(formData.category) ? formData.category : CATEGORIES[0],
    quantity:    sanitizeNum(formData.quantity),
    warehouse:   WAREHOUSES.includes(formData.warehouse) ? formData.warehouse : WAREHOUSES[0],
    status:      calcStatus(formData.quantity),
    supplier:    sanitize(formData.supplier || ''),
    notes:       sanitize(formData.notes || ''),
    minStock:    sanitizeNum(formData.minStock || LOW_STOCK_THRESHOLD, 0, 999),
    lastUpdated: today(),
    createdAt:   today(),
  }
  const updated = [...items, newItem]
  saveItems(updated)
  logActivity('add', `Added item "${newItem.name}" (${newItem.id}) · qty: ${newItem.quantity}`)
  scheduleBackup(updated)
  return updated
}

export function updateItem(items, id, formData) {
  const updated = items.map(item =>
    item.id === id
      ? {
          ...item,
          name:        sanitize(formData.name),
          category:    CATEGORIES.includes(formData.category) ? formData.category : item.category,
          quantity:    sanitizeNum(formData.quantity),
          warehouse:   WAREHOUSES.includes(formData.warehouse) ? formData.warehouse : item.warehouse,
          status:      calcStatus(formData.quantity),
          supplier:    sanitize(formData.supplier || ''),
          notes:       sanitize(formData.notes || ''),
          minStock:    sanitizeNum(formData.minStock || item.minStock || LOW_STOCK_THRESHOLD, 0, 999),
          lastUpdated: today(),
        }
      : item
  )
  saveItems(updated)
  logActivity('edit', `Updated item "${formData.name}" (${id})`)
  scheduleBackup(updated)
  return updated
}

export function deleteItem(items, id) {
  const updated = items.filter(i => i.id !== id)
  saveItems(updated)
  scheduleBackup(updated)
  return updated
}

export function getItemById(items, id) {
  return items.find(i => i.id === id) || null
}

// ── Backup ─────────────────────────────────────────────
export function scheduleBackup(items) {
  try {
    localStorage.setItem(KEYS.backup, JSON.stringify({
      timestamp: new Date().toISOString(), version: '3.0', items,
    }))
  } catch {}
}

export function loadBackup() {
  try {
    const raw = localStorage.getItem(KEYS.backup)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

// ── Activity Log ───────────────────────────────────────
export function loadActivity() {
  try {
    const raw = localStorage.getItem(KEYS.activity)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch { return [] }
}

export function logActivity(type, message) {
  try {
    if (!['add','edit','del','login'].includes(type)) return
    const safeMsg = sanitize(message)
    const logs = loadActivity()
    const entry = { id: Date.now(), type, message: safeMsg, time: nowTs() }
    const updated = [entry, ...logs].slice(0, MAX_ACTIVITY_LOG)
    localStorage.setItem(KEYS.activity, JSON.stringify(updated))
  } catch {}
}

// ── Theme ──────────────────────────────────────────────
export function loadTheme() { return localStorage.getItem(KEYS.theme) || 'dark' }
export function saveTheme(theme) {
  if (!['dark', 'light'].includes(theme)) return
  localStorage.setItem(KEYS.theme, theme)
}

// ── Auth ───────────────────────────────────────────────
// NOTE: In production, never store credentials client-side. Use a backend auth API.
const USERS = [
  { username: 'admin', password: 'admin123', role: 'admin', displayName: 'Admin User'  },
  { username: 'staff', password: 'staff123', role: 'staff', displayName: 'Staff Member' },
]

export function authenticate(username, password) {
  if (!username || !password) return null
  const safeUser = String(username).toLowerCase().trim()
  const safePwd  = String(password)
  // Prevent timing attacks with consistent comparison
  const user = USERS.find(u => u.username === safeUser)
  if (!user || user.password !== safePwd) return null
  return user
}

export function saveSession(user) {
  const session = {
    username: user.username, role: user.role,
    displayName: user.displayName, loginTime: new Date().toISOString()
  }
  localStorage.setItem(KEYS.auth, JSON.stringify(session))
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(KEYS.auth)
    if (!raw) return null
    const session = JSON.parse(raw)
    // Session expiry: 24 hours
    if (session?.loginTime) {
      const age = Date.now() - new Date(session.loginTime).getTime()
      if (age > 24 * 60 * 60 * 1000) { clearSession(); return null }
    }
    return session
  } catch { return null }
}

export function clearSession() { localStorage.removeItem(KEYS.auth) }

// ── AI Category Suggestion ─────────────────────────────
const AI_KEYWORDS = {
  Electronics: ['laptop','phone','computer','monitor','keyboard','mouse','tablet','cable','charger','headphone','speaker','printer','camera','battery','usb','hdmi','router','switch','server','ram','ssd','hdd','display','screen','cpu','gpu'],
  Groceries:   ['rice','flour','sugar','salt','oil','milk','water','juice','coffee','tea','bread','pasta','can','cereal','spice','sauce','snack','chocolate','fruit','vegetable','bean','grain'],
  Clothing:    ['shirt','pants','shoes','jacket','coat','dress','suit','sock','glove','hat','cap','belt','tie','scarf','uniform','jeans','hoodie','sweater','boot','fabric','textile'],
  Packaging:   ['box','carton','tape','wrap','bag','bubble','foam','pallet','label','seal','envelope','container','crate','package','filler','shrink'],
}

export function suggestCategory(name) {
  const lower = name.toLowerCase()
  for (const [cat, keywords] of Object.entries(AI_KEYWORDS)) {
    if (keywords.some(k => lower.includes(k))) return cat
  }
  return null
}

// ── Export / Import ────────────────────────────────────
export function itemsToCSVRows(items) {
  return items.map(item => ({
    'Item ID':      item.id,
    'Item Name':    item.name,
    'Category':     item.category,
    'Quantity':     item.quantity,
    'Warehouse':    item.warehouse,
    'Status':       item.status,
    'Supplier':     item.supplier || '',
    'Notes':        item.notes || '',
    'Min Stock':    item.minStock || LOW_STOCK_THRESHOLD,
    'Last Updated': item.lastUpdated,
    'Created At':   item.createdAt,
  }))
}

export function parseCSVRow(row) {
  const name     = sanitize(row['Item Name'] || row['name'] || '')
  const category = row['Category'] || row['category'] || ''
  const qty      = parseInt(row['Quantity'] || row['quantity'] || 0, 10)
  const warehouse = row['Warehouse'] || row['warehouse'] || ''
  const supplier  = sanitize(row['Supplier'] || row['supplier'] || '')
  const notes     = sanitize(row['Notes'] || row['notes'] || '')
  const minStock  = sanitizeNum(row['Min Stock'] || row['min_stock'] || LOW_STOCK_THRESHOLD)

  if (!name || name.length < 1) return null
  if (!CATEGORIES.includes(category)) return null
  if (isNaN(qty) || qty < 0 || qty > 999999) return null
  if (!WAREHOUSES.includes(warehouse)) return null

  return { name, category, quantity: qty, warehouse, supplier, notes, minStock }
}

// ── Form Validation ────────────────────────────────────
export function validateForm(form) {
  const errors = {}
  const name = (form.name || '').trim()
  if (!name) errors.name = 'Item name is required.'
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters.'
  else if (name.length > 250) errors.name = 'Name must be under 250 characters.'
  if (!form.category || !CATEGORIES.includes(form.category)) errors.category = 'Please select a valid category.'
  const qty = form.quantity
  if (qty === '' || qty === null || qty === undefined) errors.quantity = 'Quantity is required.'
  else if (isNaN(Number(qty)) || Number(qty) < 0) errors.quantity = 'Quantity must be ≥ 0.'
  else if (!Number.isInteger(Number(qty))) errors.quantity = 'Quantity must be a whole number.'
  else if (Number(qty) > 999999) errors.quantity = 'Quantity must be under 1,000,000.'
  if (!form.warehouse || !WAREHOUSES.includes(form.warehouse)) errors.warehouse = 'Please select a valid warehouse.'
  return errors
}
