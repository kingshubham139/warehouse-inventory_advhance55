import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CATEGORIES, WAREHOUSES, calcStatus, today, validateForm, suggestCategory, LOW_STOCK_THRESHOLD } from '../utils/storage'

const defaultForm = { name: '', category: '', quantity: '', warehouse: '', supplier: '', notes: '', minStock: String(LOW_STOCK_THRESHOLD) }

export default function ItemForm({ initialData, itemId, onSubmit, submitLabel = 'Save Item' }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialData || defaultForm)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [aiSuggest, setAiSuggest] = useState(null)
  const [listening, setListening] = useState(false)

  useEffect(() => { if (initialData) setForm(initialData) }, [initialData])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
    if (touched[name]) {
      const errs = validateForm({ ...form, [name]: value })
      setErrors(p => ({ ...p, [name]: errs[name] }))
    }
    if (name === 'name' && value.length > 2) {
      const s = suggestCategory(value)
      setAiSuggest(s && s !== form.category ? s : null)
    } else if (name === 'name') {
      setAiSuggest(null)
    }
  }

  const handleBlur = (e) => {
    const { name } = e.target
    setTouched(p => ({ ...p, [name]: true }))
    const errs = validateForm(form)
    setErrors(p => ({ ...p, [name]: errs[name] }))
  }

  const applyAiSuggest = () => { setForm(p => ({ ...p, category: aiSuggest })); setAiSuggest(null) }

  const handleSubmit = (e) => {
    e.preventDefault()
    setTouched({ name: true, category: true, quantity: true, warehouse: true })
    const errs = validateForm(form)
    if (Object.keys(errs).filter(k => errs[k]).length > 0) { setErrors(errs); return }
    onSubmit(form)
  }

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { alert('Voice input not supported in this browser.'); return }
    const r = new SR(); r.lang = 'en-US'
    r.onstart  = () => setListening(true)
    r.onend    = () => setListening(false)
    r.onerror  = () => setListening(false)
    r.onresult = (e) => {
      const t = e.results[0][0].transcript
      setForm(p => ({ ...p, name: t }))
      const s = suggestCategory(t); setAiSuggest(s || null)
    }
    r.start()
  }

  const previewStatus = form.quantity !== '' ? calcStatus(form.quantity) : '—'
  const isInStock = previewStatus === 'In Stock'

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        {/* Item ID */}
        <div className="form-group">
          <label className="form-label">Item ID</label>
          <div className="form-display">{itemId || 'AUTO-GENERATED'}</div>
          <span className="form-hint">Assigned automatically on save</span>
        </div>

        {/* Name */}
        <div className="form-group">
          <label className="form-label" htmlFor="name">Item Name *</label>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              id="name" name="name" type="text"
              className={`form-input ${errors.name ? 'error' : ''}`}
              placeholder="e.g. USB Charging Cable"
              value={form.name}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete="off"
              maxLength={250}
            />
            <button type="button" className={`voice-btn ${listening ? 'listening' : ''}`}
              onClick={startVoice} title="Voice input"
              style={{ padding: '10px 12px', background: 'var(--bg-raised)', border: '1px solid var(--border-hi)', borderRadius: 'var(--radius-sm)', flexShrink: 0, cursor: 'pointer', display:'flex', alignItems:'center', gap:6 }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:14,height:14}}><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>
            </button>
          </div>
          {errors.name && <span className="form-error">{errors.name}</span>}
          {aiSuggest && (
            <div className="ai-suggest">
              <span>💡 Suggested category: <strong>{aiSuggest}</strong></span>
              <button type="button" onClick={applyAiSuggest}>Apply</button>
            </div>
          )}
        </div>

        {/* Category */}
        <div className="form-group">
          <label className="form-label" htmlFor="category">Category *</label>
          <select id="category" name="category"
            className={`form-select ${errors.category ? 'error' : ''}`}
            value={form.category} onChange={handleChange} onBlur={handleBlur}
          >
            <option value="">Select category…</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors.category && <span className="form-error">{errors.category}</span>}
        </div>

        {/* Quantity */}
        <div className="form-group">
          <label className="form-label" htmlFor="quantity">Quantity *</label>
          <input id="quantity" name="quantity" type="number" min="0" step="1"
            className={`form-input ${errors.quantity ? 'error' : ''}`}
            placeholder="0"
            value={form.quantity} onChange={handleChange} onBlur={handleBlur}
          />
          {errors.quantity && <span className="form-error">{errors.quantity}</span>}
        </div>

        {/* Warehouse */}
        <div className="form-group">
          <label className="form-label" htmlFor="warehouse">Warehouse *</label>
          <select id="warehouse" name="warehouse"
            className={`form-select ${errors.warehouse ? 'error' : ''}`}
            value={form.warehouse} onChange={handleChange} onBlur={handleBlur}
          >
            <option value="">Select warehouse…</option>
            {WAREHOUSES.map(w => <option key={w} value={w}>{w}</option>)}
          </select>
          {errors.warehouse && <span className="form-error">{errors.warehouse}</span>}
        </div>

        {/* Supplier (new) */}
        <div className="form-group">
          <label className="form-label" htmlFor="supplier">Supplier</label>
          <input id="supplier" name="supplier" type="text"
            className="form-input" placeholder="e.g. Acme Corp"
            value={form.supplier || ''} onChange={handleChange}
            maxLength={250}
          />
          <span className="form-hint">Optional supplier or vendor name</span>
        </div>

        {/* Min Stock (new) */}
        <div className="form-group">
          <label className="form-label" htmlFor="minStock">Min Stock Threshold</label>
          <input id="minStock" name="minStock" type="number" min="0" step="1"
            className="form-input" placeholder={String(LOW_STOCK_THRESHOLD)}
            value={form.minStock || ''} onChange={handleChange}
          />
          <span className="form-hint">Alert when quantity drops below this</span>
        </div>

        {/* Notes (new) */}
        <div className="form-group full-width">
          <label className="form-label" htmlFor="notes">Notes</label>
          <textarea id="notes" name="notes"
            className="form-textarea" placeholder="Optional notes or special handling instructions…"
            value={form.notes || ''} onChange={handleChange}
            maxLength={500}
            style={{ minHeight: 80 }}
          />
        </div>
      </div>

      {/* Status Preview */}
      <div className="status-preview" style={{ marginBottom: 24 }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Status Preview</span>
        <span style={{ width: 1, height: 16, background: 'var(--border)', display: 'inline-block', margin: '0 10px' }} />
        {form.quantity === ''
          ? <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Enter a quantity</span>
          : <span className={`badge ${isInStock ? 'badge-in' : 'badge-out'}`}>
              {isInStock ? '● In Stock' : '✕ Out of Stock'}
            </span>
        }
        {form.quantity !== '' && Number(form.quantity) > 0 && Number(form.quantity) < Number(form.minStock || LOW_STOCK_THRESHOLD) && (
          <span className="badge badge-low" style={{ marginLeft: 8 }}>⚠ Below Min Stock</span>
        )}
        {form.supplier && (
          <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>Supplier: <span style={{ color: 'var(--gold)' }}>{form.supplier}</span></span>
        )}
      </div>

      <div className="form-row">
        <button type="submit" className="btn btn-primary btn-lg">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width:16,height:16}}><polyline points="20 6 9 17 4 12"/></svg>
          {submitLabel}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
          Cancel
        </button>
      </div>
    </form>
  )
}
