import { useState, useCallback, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Topbar  from './components/Topbar'
import ToastContainer from './components/Toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider, useToast } from './context/ToastContext'
import {
  loadItems, addItem, updateItem, deleteItem, logActivity,
  scheduleBackup, LOW_STOCK_THRESHOLD
} from './utils/storage'
import Login        from './pages/Login'
import Dashboard    from './pages/Dashboard'
import Home         from './pages/Home'
import { AddItem, EditItem } from './pages/ItemPages'
import Analytics    from './pages/Analytics'
import { AlertsPage, ActivityPage, ExportImportPage } from './pages/OtherPages'

const PAGE_TITLES = {
  '/':          'Inventory Items',
  '/dashboard': 'Dashboard',
  '/add':       'Add Item',
  '/analytics': 'Analytics',
  '/alerts':    'Stock Alerts',
  '/activity':  'Activity Log',
  '/export':    'Export / Import',
}

function AppLayout({ children, items }) {
  const { user } = useAuth()
  const location  = useLocation()
  const [sideOpen, setSideOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const lowStockCount = items.filter(i => i.quantity >= 0 && i.quantity < LOW_STOCK_THRESHOLD).length

  if (!user) return <Navigate to="/login" replace />

  const title = PAGE_TITLES[location.pathname]
    || (location.pathname.startsWith('/edit/') ? 'Edit Item' : 'WareP ro')

  return (
    <>
      <Sidebar open={sideOpen} onClose={() => setSideOpen(false)} lowStockCount={lowStockCount} />
      <div className="app-layout">
        <Topbar
          title={title}
          onMenuClick={() => setSideOpen(o => !o)}
          globalSearch={globalSearch}
          onGlobalSearch={setGlobalSearch}
          lowStockCount={lowStockCount}
        />
        {children(globalSearch)}
      </div>
    </>
  )
}

function AppInner() {
  const [items, setItems] = useState(() => loadItems())
  const { show } = useToast()
  const backupRef = useRef(null)

  useEffect(() => {
    backupRef.current = setInterval(() => { scheduleBackup(items) }, 30000)
    return () => clearInterval(backupRef.current)
  }, [items])

  useEffect(() => {
    const low = items.filter(i => i.quantity > 0 && i.quantity < LOW_STOCK_THRESHOLD)
    if (low.length > 0) {
      setTimeout(() => show(`⚠ ${low.length} item(s) are running low on stock`, 'warn'), 1500)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleAdd = useCallback((formData) => {
    setItems(prev => addItem(prev, formData))
  }, [])

  const handleEdit = useCallback((id, formData) => {
    setItems(prev => updateItem(prev, id, formData))
  }, [])

  const handleDelete = useCallback((id) => {
    const item = items.find(i => i.id === id)
    if (item) {
      logActivity('del', `Deleted item "${item.name}" (${item.id})`)
      setItems(prev => deleteItem(prev, id))
    }
  }, [items])

  const handleImport = useCallback((newItems) => {
    setItems(newItems)
  }, [])

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/*" element={
        <AppLayout items={items}>
          {(globalSearch) => (
            <Routes>
              <Route path="/dashboard" element={<Dashboard items={items} />} />
              <Route path="/"          element={<Home items={items} onDelete={handleDelete} globalSearch={globalSearch} />} />
              <Route path="/add"       element={<AddItem onAdd={handleAdd} />} />
              <Route path="/edit/:id"  element={<EditItem items={items} onEdit={handleEdit} />} />
              <Route path="/analytics" element={<Analytics items={items} />} />
              <Route path="/alerts"    element={<AlertsPage items={items} />} />
              <Route path="/activity"  element={<ActivityPage />} />
              <Route path="/export"    element={<ExportImportPage items={items} onImport={handleImport} />} />
              <Route path="*"          element={<Navigate to="/dashboard" replace />} />
            </Routes>
          )}
        </AppLayout>
      } />
    </Routes>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <AppInner />
            <ToastContainer />
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
