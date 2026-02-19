import { useNavigate, useParams } from 'react-router-dom'
import ItemForm from '../components/ItemForm'
import { getItemById, logActivity, LOW_STOCK_THRESHOLD } from '../utils/storage'
import { useToast } from '../context/ToastContext'

export function AddItem({ onAdd }) {
  const navigate = useNavigate()
  const { show }  = useToast()

  const handleSubmit = (formData) => {
    onAdd(formData)
    show('Item added successfully!', 'success')
    navigate('/')
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div className="header-row">
          <div>
            <h1>Add <span>Item</span></h1>
            <p>Enter the details for the new inventory item</p>
          </div>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>← Back</button>
        </div>
      </div>
      <div className="glass-card">
        <ItemForm onSubmit={handleSubmit} submitLabel="Add Item" />
      </div>
    </div>
  )
}

export function EditItem({ items, onEdit }) {
  const { id }    = useParams()
  const navigate  = useNavigate()
  const { show }  = useToast()
  const item      = getItemById(items, id)

  if (!item) {
    return (
      <div className="page-content">
        <div className="glass-card">
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>Item Not Found</h3>
            <p>The item <strong>{id}</strong> does not exist in the inventory.</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>Back to Inventory</button>
          </div>
        </div>
      </div>
    )
  }

  const initialData = {
    name:      item.name,
    category:  item.category,
    quantity:  String(item.quantity),
    warehouse: item.warehouse,
    supplier:  item.supplier || '',
    notes:     item.notes || '',
    minStock:  String(item.minStock || LOW_STOCK_THRESHOLD),
  }

  const handleSubmit = (formData) => {
    onEdit(id, formData)
    show(`"${formData.name}" updated!`, 'success')
    navigate('/')
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <div className="header-row">
          <div>
            <h1>Edit <span>Item</span></h1>
            <p>Editing: <span style={{ fontFamily: 'DM Mono', color: 'var(--gold)' }}>{item.id}</span> — {item.name}</p>
          </div>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>← Back</button>
        </div>
      </div>
      <div className="glass-card">
        <ItemForm initialData={initialData} itemId={item.id} onSubmit={handleSubmit} submitLabel="Save Changes" />
      </div>
    </div>
  )
}
