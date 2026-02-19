import { useNavigate } from 'react-router-dom'
import { LOW_STOCK_THRESHOLD } from '../utils/storage'
import { useAuth } from '../context/AuthContext'
import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'

const EditIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
const TrashIcon= () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>
const QRIcon   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>

export default function InventoryGrid({ items, onDeleteRequest }) {
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const [qrItem, setQrItem] = useState(null)

  if (!items.length) {
    return (
      <div className="table-wrapper">
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <h3>No items found</h3>
          <p>Try adjusting your filters or add a new item to the inventory.</p>
          {isAdmin && <button className="btn btn-primary" onClick={() => navigate('/add')}>+ Add First Item</button>}
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="items-grid-view">
        {items.map(item => {
          const isLow = item.quantity > 0 && item.quantity < LOW_STOCK_THRESHOLD
          const isOut = item.quantity === 0
          const qtyColor = isOut ? 'var(--red)' : isLow ? 'var(--amber)' : 'var(--emerald)'

          return (
            <div key={item.id} className="item-card">
              <div className="item-card-header">
                <span className="item-card-id">{item.id}</span>
                {item.status === 'In Stock'
                  ? <span className="badge badge-in">● In Stock</span>
                  : <span className="badge badge-out">✕ Out</span>}
              </div>

              <div className="item-card-name">
                {item.name}
                {isLow && !isOut && <span className="badge badge-low" style={{ marginLeft: 6 }}>⚠ LOW</span>}
              </div>

              <div className="item-card-meta">
                <span className="badge badge-cat">{item.category}</span>
                <span className="badge badge-wh">{item.warehouse}</span>
              </div>

              <div style={{ marginBottom: 4 }}>
                <div style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 4 }}>Quantity</div>
                <div className="item-card-qty" style={{ color: qtyColor }}>{item.quantity}</div>
                <div className="health-bar-wrap">
                  <div className="health-bar" style={{
                    width: `${Math.min(item.quantity / 20 * 100, 100)}%`,
                    background: qtyColor,
                  }} />
                </div>
              </div>

              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'DM Mono', marginTop: 4 }}>
                Updated {item.lastUpdated}
              </div>

              <div className="item-card-actions">
                <button className="btn-icon qr" onClick={() => setQrItem(item)} title="QR Code" style={{ flex: 'none' }}><QRIcon /></button>
                {isAdmin && (
                  <>
                    <button className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => navigate(`/edit/${item.id}`)}>
                      <EditIcon /> Edit
                    </button>
                    <button className="btn-icon del" onClick={() => onDeleteRequest(item)} title="Delete"><TrashIcon /></button>
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {qrItem && (
        <div className="modal-overlay" onClick={() => setQrItem(null)}>
          <div className="modal qr-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-icon info" style={{ margin: '0 auto 16px' }}><QRIcon /></div>
            <h3>{qrItem.name}</h3>
            <p style={{ margin: '4px 0 0' }}>
              <span style={{ fontFamily: 'DM Mono', color: 'var(--gold)', fontSize: 13 }}>{qrItem.id}</span>
            </p>
            <div style={{ margin: '20px auto', display: 'flex', justifyContent: 'center' }}>
              <div style={{ background: '#fff', padding: 16, borderRadius: 12 }}>
                <QRCodeSVG value={`WAREPRO|${qrItem.id}|${qrItem.name}|${qrItem.warehouse}|qty:${qrItem.quantity}`} size={180} level="M" />
              </div>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 20 }}>
              {qrItem.warehouse} · {qrItem.category} · qty: {qrItem.quantity}
            </p>
            <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setQrItem(null)}>Close</button>
          </div>
        </div>
      )}
    </>
  )
}
