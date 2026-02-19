import { useState, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import InventoryTable from '../components/InventoryTable'
import InventoryGrid from '../components/InventoryGrid'
import ConfirmModal from '../components/ConfirmModal'
import Pagination from '../components/Pagination'
import { CATEGORIES, WAREHOUSES, LOW_STOCK_THRESHOLD, ITEMS_PER_PAGE } from '../utils/storage'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const SearchIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:14,height:14}}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
const MicIcon   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:14,height:14}}><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
const ListIcon  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
const GridIcon  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>

export default function Home({ items, onDelete, globalSearch }) {
  const navigate    = useNavigate()
  const { isAdmin } = useAuth()
  const { show }    = useToast()

  const [search,    setSearch]    = useState('')
  const [category,  setCategory]  = useState('')
  const [warehouse, setWarehouse] = useState('')
  const [status,    setStatus]    = useState('')
  const [sortField, setSortField] = useState('id')
  const [sortDir,   setSortDir]   = useState('asc')
  const [page,      setPage]      = useState(1)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [listening, setListening] = useState(false)
  const [view,      setView]      = useState('table') // 'table' | 'grid'

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
    setPage(1)
  }

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { show('Voice search not supported', 'warn'); return }
    const r = new SR(); r.lang = 'en-US'
    r.onstart  = () => setListening(true)
    r.onend    = () => setListening(false)
    r.onerror  = () => setListening(false)
    r.onresult = e => { setSearch(e.results[0][0].transcript); setPage(1) }
    r.start()
  }

  const effectiveSearch = globalSearch || search

  const filtered = useMemo(() => {
    const q = effectiveSearch.toLowerCase().trim()
    let arr = items.filter(item => {
      const matchSearch = !q
        || item.name.toLowerCase().includes(q)
        || item.category.toLowerCase().includes(q)
        || item.warehouse.toLowerCase().includes(q)
        || item.id.toLowerCase().includes(q)
      const matchCat  = !category  || item.category  === category
      const matchWh   = !warehouse || item.warehouse  === warehouse
      const matchStat = !status    || item.status === status
        || (status === 'low' && item.quantity > 0 && item.quantity < LOW_STOCK_THRESHOLD)
      return matchSearch && matchCat && matchWh && matchStat
    })

    arr.sort((a, b) => {
      let va = a[sortField], vb = b[sortField]
      if (sortField === 'quantity') { va = Number(va); vb = Number(vb) }
      else { va = String(va).toLowerCase(); vb = String(vb).toLowerCase() }
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return arr
  }, [items, effectiveSearch, category, warehouse, status, sortField, sortDir])

  const paged = useMemo(() => {
    const s = (page - 1) * ITEMS_PER_PAGE
    return filtered.slice(s, s + ITEMS_PER_PAGE)
  }, [filtered, page])

  const handleDeleteConfirm = useCallback(() => {
    onDelete(deleteTarget.id)
    show(`"${deleteTarget.name}" deleted`, 'success')
    setDeleteTarget(null)
  }, [deleteTarget, onDelete, show])

  const clearFilters = () => { setSearch(''); setCategory(''); setWarehouse(''); setStatus(''); setPage(1) }
  const hasFilters   = search || category || warehouse || status

  // Summary stats
  const lowCount = filtered.filter(i => i.quantity > 0 && i.quantity < LOW_STOCK_THRESHOLD).length
  const outCount = filtered.filter(i => i.quantity === 0).length

  return (
    <div className="page-content">
      <div className="page-header">
        <div className="header-row">
          <div>
            <h1>Inventory <span>Items</span></h1>
            <p>{filtered.length} of {items.length} items shown{lowCount > 0 ? ` · ${lowCount} low stock` : ''}{outCount > 0 ? ` · ${outCount} out of stock` : ''}</p>
          </div>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => navigate('/add')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width:14,height:14}}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Item
            </button>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-wrap" style={{ flex: 2, minWidth: 220 }}>
          <SearchIcon />
          <input type="text" className="search-input"
            placeholder="Search name, ID, category, warehouse…"
            value={globalSearch || search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
          />
          <button type="button" className={`voice-btn ${listening ? 'listening' : ''}`} onClick={startVoice} title="Voice search">
            <MicIcon />
          </button>
        </div>

        <select className="filter-select" value={category} onChange={e => { setCategory(e.target.value); setPage(1) }}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <select className="filter-select" value={warehouse} onChange={e => { setWarehouse(e.target.value); setPage(1) }}>
          <option value="">All Warehouses</option>
          {WAREHOUSES.map(w => <option key={w} value={w}>{w}</option>)}
        </select>

        <select className="filter-select" value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}>
          <option value="">All Status</option>
          <option value="In Stock">In Stock</option>
          <option value="Out of Stock">Out of Stock</option>
          <option value="low">Low Stock (&lt;{LOW_STOCK_THRESHOLD})</option>
        </select>

        {hasFilters && (
          <button className="btn btn-secondary btn-sm" onClick={clearFilters}>✕ Clear</button>
        )}

        {/* View Toggle */}
        <div className="view-toggle" style={{ marginLeft: 'auto' }}>
          <button className={`view-btn ${view === 'table' ? 'active' : ''}`} onClick={() => setView('table')} title="Table view">
            <ListIcon />
          </button>
          <button className={`view-btn ${view === 'grid' ? 'active' : ''}`} onClick={() => setView('grid')} title="Grid view">
            <GridIcon />
          </button>
        </div>
      </div>

      {view === 'table' ? (
        <InventoryTable
          items={paged}
          onDeleteRequest={setDeleteTarget}
          sortField={sortField}
          sortDir={sortDir}
          onSort={handleSort}
        />
      ) : (
        <InventoryGrid
          items={paged}
          onDeleteRequest={setDeleteTarget}
        />
      )}

      <Pagination
        total={filtered.length}
        page={page}
        perPage={ITEMS_PER_PAGE}
        onPage={p => { setPage(p); window.scrollTo(0, 0) }}
      />

      <ConfirmModal item={deleteTarget} onConfirm={handleDeleteConfirm} onCancel={() => setDeleteTarget(null)} />
    </div>
  )
}
