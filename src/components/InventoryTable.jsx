import { useNavigate } from 'react-router-dom'
import { LOW_STOCK_THRESHOLD } from '../utils/storage'
import { useAuth } from '../context/AuthContext'
import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'

const EditIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
const TrashIcon= () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
const QRIcon   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
const SortAsc  = () => <span className="sort-indicator">↑</span>
const SortDesc = () => <span className="sort-indicator">↓</span>

export default function InventoryTable({ items, onDeleteRequest, sortField, sortDir, onSort }) {
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const [qrItem, setQrItem] = useState(null)

  const SortBtn = ({ field, label }) => (
    <th className={sortField === field ? 'sorted' : ''} onClick={() => onSort(field)}>
      {label}
      {sortField === field ? (sortDir === 'asc' ? <SortAsc /> : <SortDesc />) : null}
    </th>
  )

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
      <div className="table-wrapper">
        <div className="table-wrapper-inner">
          <table className="inventory-table">
            <thead>
              <tr>
                <SortBtn field="id"       label="Item ID" />
                <SortBtn field="name"     label="Name" />
                <SortBtn field="category" label="Category" />
                <SortBtn field="quantity" label="Qty" />
                <th>Warehouse</th>
                <th>Status</th>
                <SortBtn field="lastUpdated" label="Updated" />
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => {
                const isLow = item.quantity > 0 && item.quantity < LOW_STOCK_THRESHOLD
                const isOut = item.quantity === 0
                const qtyClass = isOut ? 'low' : isLow ? 'warn' : 'ok'

                return (
                  <tr key={item.id} className={isLow || isOut ? 'low-stock-row' : ''}>
                    <td><span className="cell-id">{item.id}</span></td>
                    <td>
                      <span className={`cell-name ${isLow || isOut ? 'danger' : ''}`}>
                        {item.name}
                        {isLow && <span className="badge badge-low">⚠ LOW</span>}
                        {isOut && <span className="badge badge-low">✕ OUT</span>}
                      </span>
                    </td>
                    <td><span className="badge badge-cat">{item.category}</span></td>
                    <td><span className={`cell-qty ${qtyClass}`}>{item.quantity}</span></td>
                    <td><span className="badge badge-wh">{item.warehouse}</span></td>
                    <td>
                      {item.status === 'In Stock'
                        ? <span className="badge badge-in">● In Stock</span>
                        : <span className="badge badge-out">✕ Out of Stock</span>}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
                      {item.lastUpdated}
                    </td>
                    <td>
                      <div className="action-cell">
                        <button className="btn-icon qr" onClick={() => setQrItem(item)} title="QR Code"><QRIcon /></button>
                        {isAdmin && <button className="btn-icon edit" onClick={() => navigate(`/edit/${item.id}`)} title="Edit"><EditIcon /></button>}
                        {isAdmin && <button className="btn-icon del" onClick={() => onDeleteRequest(item)} title="Delete"><TrashIcon /></button>}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Code Modal */}
      {qrItem && (
        <div className="modal-overlay" onClick={() => setQrItem(null)}>
          <div className="modal qr-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-icon info" style={{ margin: '0 auto 16px' }}>
              <QRIcon />
            </div>
            <h3 style={{ textAlign: 'center', marginBottom: 4 }}>{qrItem.name}</h3>
            <p style={{ textAlign: 'center', fontSize: 12, margin: '4px 0 0' }}>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>{qrItem.id}</span>
            </p>
            <div className="qr-wrapper" style={{ margin: '20px auto', display: 'flex', justifyContent: 'center' }}>
              <div style={{ background: '#fff', padding: 16, borderRadius: 12 }}>
                <QRCodeSVG
                  value={`WAREPRO|${qrItem.id}|${qrItem.name}|${qrItem.warehouse}|qty:${qrItem.quantity}`}
                  size={180}
                  level="M"
                  includeMargin={false}
                />
              </div>
            </div>
            <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>
              Scan to view item details<br/>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10 }}>
                {qrItem.warehouse} · {qrItem.category} · qty: {qrItem.quantity}
              </span>
            </p>
            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => setQrItem(null)}>Close</button>
          </div>
        </div>
      )}
    </>
  )
}
