import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid, AreaChart, Area
} from 'recharts'
import { LOW_STOCK_THRESHOLD, WAREHOUSES, CATEGORIES } from '../utils/storage'
import { useAuth } from '../context/AuthContext'

const CHART_COLORS = ['#E8B84B', '#60A5FA', '#A78BFA', '#34D399', '#FBBF24', '#F87171']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-label">{label}</div>
      <div className="custom-tooltip-value">{payload[0]?.value}</div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function getTimeLabel() {
  return new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}

export default function Dashboard({ items }) {
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()

  const stats = useMemo(() => {
    const total    = items.length
    const inStock  = items.filter(i => i.status === 'In Stock').length
    const outStock = items.filter(i => i.status === 'Out of Stock').length
    const lowStock = items.filter(i => i.quantity > 0 && i.quantity < LOW_STOCK_THRESHOLD).length
    const totalQty = items.reduce((s, i) => s + i.quantity, 0)
    const avgQty   = total > 0 ? Math.round(totalQty / total) : 0
    const healthPct = total > 0 ? Math.round(items.filter(i => i.quantity >= LOW_STOCK_THRESHOLD).length / total * 100) : 100
    return { total, inStock, outStock, lowStock, totalQty, avgQty, healthPct }
  }, [items])

  const warehouseData = useMemo(() =>
    WAREHOUSES.map(w => ({
      name: w.replace('Warehouse ', 'WH-'),
      items: items.filter(i => i.warehouse === w).length,
      qty:   items.filter(i => i.warehouse === w).reduce((s, i) => s + i.quantity, 0),
      inStock: items.filter(i => i.warehouse === w && i.status === 'In Stock').length,
    }))
  , [items])

  const categoryData = useMemo(() =>
    CATEGORIES
      .map(c => ({ name: c, value: items.filter(i => i.category === c).length }))
      .filter(d => d.value > 0)
  , [items])

  const stockData = useMemo(() => [
    { name: 'In Stock',    value: stats.inStock,  color: '#34D399' },
    { name: 'Out of Stock',value: stats.outStock, color: '#F87171' },
    { name: 'Low Stock',   value: stats.lowStock, color: '#FBBF24' },
  ], [stats])

  const trendData = useMemo(() => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i)
      const label = d.toLocaleDateString('en', { weekday: 'short' })
      const dateStr = d.toISOString().slice(0, 10)
      days.push({
        name: label,
        items: items.filter(it => it.lastUpdated === dateStr || it.createdAt === dateStr).length,
        qty: items.filter(it => it.createdAt === dateStr).reduce((s, it) => s + it.quantity, 0)
      })
    }
    return days
  }, [items])

  const recentItems = useMemo(() =>
    [...items].sort((a, b) => b.createdAt?.localeCompare(a.createdAt)).slice(0, 5)
  , [items])

  return (
    <div className="page-content">
      {/* Greeting Banner */}
      <div className="greeting-banner">
        <div className="greeting-time">{getTimeLabel()}</div>
        <div className="greeting-title">{getGreeting()}, <em>{user?.displayName}</em> 👋</div>
        <div className="greeting-sub">Here's what's happening across your warehouses today.</div>
      </div>

      {/* Header */}
      <div className="page-header" style={{ marginBottom: 20 }}>
        <div className="header-row">
          <div>
            <h1>Overview <span>Dashboard</span></h1>
            <p>{stats.total} items · {stats.healthPct}% inventory health</p>
          </div>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => navigate('/add')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{width:15,height:15}}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Item
            </button>
          )}
        </div>
      </div>

      {/* KPI row */}
      <div className="kpi-row">
        {[
          { label: 'Total Qty', value: stats.totalQty.toLocaleString(), color: 'var(--gold)' },
          { label: 'Avg per SKU', value: stats.avgQty, color: 'var(--sapphire)' },
          { label: 'Health', value: `${stats.healthPct}%`, color: stats.healthPct >= 80 ? 'var(--emerald)' : 'var(--amber)' },
          { label: 'Categories', value: CATEGORIES.length, color: 'var(--violet)' },
          { label: 'Warehouses', value: WAREHOUSES.length, color: 'var(--gold)' },
        ].map(k => (
          <div key={k.label} className="kpi-chip">
            <span className="kpi-chip-label">{k.label}</span>
            <span className="kpi-chip-value" style={{ color: k.color }}>{k.value}</span>
          </div>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon gold">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
          </div>
          <div className="stat-card-label">Total SKUs</div>
          <div className="stat-card-value">{stats.total}</div>
          <div className="stat-card-sub">Across all warehouses</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon emerald">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div className="stat-card-label">In Stock</div>
          <div className="stat-card-value">{stats.inStock}</div>
          <div className="stat-card-sub">{stats.total > 0 ? Math.round(stats.inStock/stats.total*100) : 0}% of inventory</div>
          <span className="stat-card-trend trend-up">Healthy</span>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon amber">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <div className="stat-card-label">Low Stock</div>
          <div className="stat-card-value" style={{ color: stats.lowStock > 0 ? 'var(--amber)' : 'inherit' }}>
            {stats.lowStock}
          </div>
          <div className="stat-card-sub">Below {LOW_STOCK_THRESHOLD} units</div>
          {stats.lowStock > 0 && <span className="stat-card-trend trend-warn">Reorder</span>}
        </div>

        <div className="stat-card">
          <div className="stat-card-icon red">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </div>
          <div className="stat-card-label">Out of Stock</div>
          <div className="stat-card-value" style={{ color: stats.outStock > 0 ? 'var(--red)' : 'inherit' }}>
            {stats.outStock}
          </div>
          <div className="stat-card-sub">Zero quantity</div>
          {stats.outStock > 0 && <span className="stat-card-trend trend-down">Critical</span>}
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Items per Warehouse</div>
              <div className="chart-subtitle">Distribution across locations</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={warehouseData} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12, fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'DM Mono' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="items" fill="url(#barGrad)" radius={[6,6,0,0]} />
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E8B84B" stopOpacity={0.9}/>
                  <stop offset="100%" stopColor="#9A6A08" stopOpacity={0.6}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Category Distribution</div>
              <div className="chart-subtitle">Items grouped by category</div>
            </div>
          </div>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                  dataKey="value" paddingAngle={3}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 220, color: 'var(--text-muted)', fontSize: 13 }}>No data yet</div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Activity Trend</div>
              <div className="chart-subtitle">Items added or updated (7 days)</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E8B84B" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#E8B84B" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="items" stroke="#E8B84B" strokeWidth={2}
                fill="url(#areaGrad)"
                dot={{ fill: '#E8B84B', strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6, fill: '#E8B84B' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Stock Status Overview</div>
              <div className="chart-subtitle">In stock vs out of stock</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stockData} layout="vertical" barSize={22}>
              <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} width={96} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[0,6,6,0]}>
                {stockData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Warehouse qty detail */}
      <div className="charts-grid" style={{ gridTemplateColumns: '1fr' }}>
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Total Quantity per Warehouse</div>
              <div className="chart-subtitle">Sum of all item quantities per location</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={warehouseData} barSize={70}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="qty" fill="url(#qtyGrad)" radius={[8,8,0,0]} />
              <defs>
                <linearGradient id="qtyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34D399" stopOpacity={0.9}/>
                  <stop offset="100%" stopColor="#60A5FA" stopOpacity={0.6}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Items */}
      {recentItems.length > 0 && (
        <div className="chart-card" style={{ marginTop: 14 }}>
          <div className="chart-header">
            <div>
              <div className="chart-title">Recently Added Items</div>
              <div className="chart-subtitle">Latest 5 additions to inventory</div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/')}>View All</button>
          </div>
          <div className="table-wrapper-inner">
            <table className="inventory-table" style={{ margin: 0 }}>
              <thead>
                <tr>
                  <th>ID</th><th>Name</th><th>Category</th><th>Qty</th><th>Warehouse</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentItems.map(item => (
                  <tr key={item.id}>
                    <td><span className="cell-id">{item.id}</span></td>
                    <td><span className="cell-name">{item.name}</span></td>
                    <td><span className="badge badge-cat">{item.category}</span></td>
                    <td>
                      <span className={`cell-qty ${item.quantity === 0 ? 'low' : item.quantity < LOW_STOCK_THRESHOLD ? 'warn' : 'ok'}`}>
                        {item.quantity}
                      </span>
                    </td>
                    <td><span className="badge badge-wh">{item.warehouse}</span></td>
                    <td>
                      {item.status === 'In Stock'
                        ? <span className="badge badge-in">● In Stock</span>
                        : <span className="badge badge-out">✕ Out</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
