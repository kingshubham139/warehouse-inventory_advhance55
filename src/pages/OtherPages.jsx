import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadActivity, LOW_STOCK_THRESHOLD, itemsToCSVRows, parseCSVRow, addItem, loadItems } from '../utils/storage'
import { useToast } from '../context/ToastContext'
import Papa from 'papaparse'

// ── LOW STOCK ALERTS ──────────────────────────────────
export function AlertsPage({ items }) {
  const navigate = useNavigate()
  const lowItems = items.filter(i => i.quantity > 0 && i.quantity < (i.minStock || LOW_STOCK_THRESHOLD))
  const outItems = items.filter(i => i.quantity === 0)

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Stock <span>Alerts</span></h1>
        <p>Items requiring immediate attention</p>
      </div>

      {lowItems.length === 0 && outItems.length === 0 ? (
        <div className="glass-card">
          <div className="empty-state">
            <div className="empty-icon">✅</div>
            <h3>All Clear</h3>
            <p>No items need restocking. Your inventory looks healthy!</p>
          </div>
        </div>
      ) : (
        <>
          {outItems.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div className="section-label">🔴 Out of Stock — {outItems.length} item{outItems.length !== 1 ? 's' : ''}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {outItems.map(item => (
                  <AlertCard key={item.id} item={item} type="out" onEdit={() => navigate(`/edit/${item.id}`)} />
                ))}
              </div>
            </div>
          )}
          {lowItems.length > 0 && (
            <div>
              <div className="section-label">🟠 Low Stock — {lowItems.length} item{lowItems.length !== 1 ? 's' : ''}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {lowItems.map(item => (
                  <AlertCard key={item.id} item={item} type="low" onEdit={() => navigate(`/edit/${item.id}`)} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function AlertCard({ item, type, onEdit }) {
  const threshold = item.minStock || LOW_STOCK_THRESHOLD
  const pct = type === 'out' ? 0 : Math.min((item.quantity / threshold) * 100, 100)
  const borderColor = type === 'out' ? 'rgba(248,113,113,0.3)' : 'rgba(251,191,36,0.3)'
  const accentColor = type === 'out' ? 'var(--red)' : 'var(--amber)'

  return (
    <div style={{
      background: 'var(--bg-card)', border: `1px solid ${borderColor}`,
      borderRadius: 'var(--radius-lg)', padding: '18px 22px',
      display: 'flex', alignItems: 'center', gap: 16,
      transition: 'transform 0.2s ease',
    }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
          <span style={{ fontFamily: 'DM Mono', fontSize: 11, color: 'var(--gold)', background: 'var(--gold-dim)', padding: '2px 8px', borderRadius: 'var(--radius-xs)', border: '1px solid var(--gold-pale)' }}>{item.id}</span>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{item.name}</span>
          <span className="badge badge-cat">{item.category}</span>
          <span className="badge badge-wh">{item.warehouse}</span>
          {item.supplier && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Supplier: {item.supplier}</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="health-bar-wrap" style={{ flex: 1 }}>
            <div className="health-bar" style={{ width: `${pct}%`, background: accentColor }} />
          </div>
          <span style={{ fontFamily: 'DM Mono', fontWeight: 700, color: accentColor, fontSize: 15, minWidth: 60 }}>
            {item.quantity} / {threshold}
          </span>
        </div>
      </div>
      <button className="btn btn-primary btn-sm" onClick={onEdit}>Restock</button>
    </div>
  )
}

// ── ACTIVITY LOG ─────────────────────────────────────
export function ActivityPage() {
  const logs = loadActivity()
  const ICONS = {
    add:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    edit:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    del:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>,
    login: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>,
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Activity <span>Log</span></h1>
        <p>Full audit trail of all inventory actions</p>
      </div>

      <div className="glass-card" style={{ padding: '8px 24px' }}>
        {logs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No Activity Yet</h3>
            <p>All inventory actions will be recorded here.</p>
          </div>
        ) : (
          <div className="activity-list">
            {logs.map(log => (
              <div key={log.id} className="activity-item">
                <div className={`activity-dot ${log.type}`}>{ICONS[log.type] || ICONS.edit}</div>
                <div style={{ flex: 1 }}>
                  <div className="activity-text">{log.message}</div>
                  <div className="activity-time">{log.time}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── EXPORT / IMPORT ───────────────────────────────────
export function ExportImportPage({ items, onImport }) {
  const { show } = useToast()
  const fileRef = useRef()
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState(null)

  function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = filename; a.click()
    URL.revokeObjectURL(url)
  }

  const exportCSV = () => {
    const rows = itemsToCSVRows(items)
    const csv  = Papa.unparse(rows)
    downloadFile(csv, 'warepro-inventory.csv', 'text/csv;charset=utf-8;')
    show('CSV exported successfully!', 'success')
  }

  const exportJSON = () => {
    const json = JSON.stringify({ version: '3.0', exportedAt: new Date().toISOString(), count: items.length, items }, null, 2)
    downloadFile(json, `warepro-backup-${new Date().toISOString().slice(0,10)}.json`, 'application/json')
    show('JSON backup exported!', 'success')
  }

  const handleFile = (file) => {
    if (!file) return
    if (!file.name.match(/\.(csv|json)$/i)) {
      show('Only CSV and JSON files are supported', 'error'); return
    }
    if (file.size > 5 * 1024 * 1024) {
      show('File too large (max 5MB)', 'error'); return
    }

    if (file.name.endsWith('.json')) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result)
          const rows = Array.isArray(data) ? data : (data.items || [])
          processRows(rows)
        } catch { show('Invalid JSON file', 'error') }
      }
      reader.readAsText(file)
    } else {
      Papa.parse(file, {
        header: true, skipEmptyLines: true,
        complete: (result) => processRows(result.data)
      })
    }
  }

  const processRows = (rows) => {
    if (!Array.isArray(rows)) { show('Invalid file format', 'error'); return }
    const valid = rows.map(parseCSVRow).filter(Boolean)
    if (valid.length === 0) { show('No valid rows found — check required columns (Item Name, Category, Quantity, Warehouse)', 'error'); return }
    setPreview(valid)
  }

  const confirmImport = () => {
    let current = loadItems()
    preview.forEach(row => { current = addItem(current, row) })
    onImport(current)
    show(`${preview.length} items imported successfully!`, 'success')
    setPreview(null)
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Export <span>/ Import</span></h1>
        <p>Backup and transfer your inventory data securely</p>
      </div>

      <div className="section-label">Export Data</div>
      <div className="export-bar" style={{ marginBottom: 24 }}>
        <button className="btn btn-primary" onClick={exportCSV}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:14,height:14}}><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export CSV
        </button>
        <button className="btn btn-secondary" onClick={exportJSON}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:14,height:14}}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          JSON Backup
        </button>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 'auto' }}>{items.length} items in inventory</span>
      </div>

      <div className="divider" />
      <div className="section-label" style={{ marginTop: 24 }}>Import from CSV / JSON</div>

      {!preview ? (
        <>
          <div
            className={`import-zone ${dragging ? 'dragging' : ''}`}
            onClick={() => fileRef.current.click()}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]) }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
              <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/>
            </svg>
            <p><strong>Click or drag a file here</strong> to import</p>
            <p style={{ fontSize: 12, marginTop: 6, color: 'var(--text-muted)' }}>
              Supported: .csv, .json (max 5MB)<br/>
              Required columns: Item Name, Category, Quantity, Warehouse
            </p>
          </div>
          <input ref={fileRef} type="file" accept=".csv,.json" onChange={e => handleFile(e.target.files[0])} />
        </>
      ) : (
        <div className="glass-card" style={{ padding: 24 }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
            Found <strong style={{ color: 'var(--gold)' }}>{preview.length}</strong> valid items to import. Review below:
          </p>
          <div style={{ maxHeight: 280, overflowY: 'auto', marginBottom: 20 }}>
            {preview.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13, alignItems: 'center' }}>
                <span style={{ color: 'var(--gold)', fontFamily: 'DM Mono', minWidth: 28, fontSize: 11 }}>{i+1}</span>
                <span style={{ flex: 1, fontWeight: 500 }}>{item.name}</span>
                <span className="badge badge-cat">{item.category}</span>
                <span className="badge badge-wh">{item.warehouse}</span>
                <span style={{ fontFamily: 'DM Mono', color: 'var(--emerald)', fontWeight: 700 }}>×{item.quantity}</span>
                {item.supplier && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.supplier}</span>}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" onClick={confirmImport}>Import {preview.length} Items</button>
            <button className="btn btn-secondary" onClick={() => setPreview(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}
