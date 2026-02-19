import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend, RadarChart, PolarGrid, PolarAngleAxis, Radar,
  CartesianGrid
} from 'recharts'
import { CATEGORIES, WAREHOUSES, LOW_STOCK_THRESHOLD } from '../utils/storage'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="custom-tooltip">
      <div className="custom-tooltip-label">{label}</div>
      <div className="custom-tooltip-value">{payload[0]?.value}</div>
    </div>
  )
}

const COLORS = ['#00E5FF', '#448AFF', '#BA68C8', '#00E676', '#FF9100', '#FF3D57']

export default function Analytics({ items }) {
  const catQty = useMemo(() =>
    CATEGORIES.map(c => ({
      name: c,
      items: items.filter(i => i.category === c).length,
      qty:   items.filter(i => i.category === c).reduce((s, i) => s + i.quantity, 0),
    }))
  , [items])

  const whDetail = useMemo(() =>
    WAREHOUSES.map(w => ({
      name: w.replace('Warehouse ', 'WH-'),
      total: items.filter(i => i.warehouse === w).length,
      inStock: items.filter(i => i.warehouse === w && i.status === 'In Stock').length,
      outStock: items.filter(i => i.warehouse === w && i.status === 'Out of Stock').length,
      lowStock: items.filter(i => i.warehouse === w && i.quantity > 0 && i.quantity < LOW_STOCK_THRESHOLD).length,
    }))
  , [items])

  const radarData = useMemo(() =>
    WAREHOUSES.map(w => {
      const wItems = items.filter(i => i.warehouse === w)
      return {
        warehouse: w.replace('Warehouse ', 'WH-'),
        items: wItems.length,
        qty: Math.min(wItems.reduce((s, i) => s + i.quantity, 0), 999),
        healthy: wItems.filter(i => i.quantity >= LOW_STOCK_THRESHOLD).length,
      }
    })
  , [items])

  const topItems = useMemo(() =>
    [...items].sort((a, b) => b.quantity - a.quantity).slice(0, 8)
  , [items])

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Inventory <span>Analytics</span></h1>
        <p>Deep insights into your warehouse data</p>
      </div>

      {/* Quick metrics row */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total SKUs',    value: items.length,                                                          color: 'cyan' },
          { label: 'Avg Qty/Item',  value: items.length ? Math.round(items.reduce((s,i)=>s+i.quantity,0)/items.length) : 0, color: 'green' },
          { label: 'Total Stock',   value: items.reduce((s, i) => s + i.quantity, 0),                            color: 'purple' },
          { label: 'Health Score',  value: items.length ? Math.round(items.filter(i=>i.quantity>=LOW_STOCK_THRESHOLD).length/items.length*100)+'%' : 'N/A', color: 'gold' },
        ].map(m => (
          <div key={m.label} className="stat-card">
            <div className={`stat-card-icon ${m.color}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
            </div>
            <div className="stat-card-label">{m.label}</div>
            <div className="stat-card-value">{m.value}</div>
          </div>
        ))}
      </div>

      <div className="analytics-charts">
        {/* Category quantity */}
        <div className="chart-card">
          <div className="chart-header">
            <div><div className="chart-title">Quantity by Category</div><div className="chart-subtitle">Total units per category</div></div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={catQty} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="qty" radius={[6,6,0,0]}>
                {catQty.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category items */}
        <div className="chart-card">
          <div className="chart-header">
            <div><div className="chart-title">SKUs by Category</div><div className="chart-subtitle">Number of distinct items</div></div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={catQty.filter(d=>d.items>0)} cx="50%" cy="50%" outerRadius={90} dataKey="items">
                {catQty.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Warehouse health comparison */}
        <div className="chart-card">
          <div className="chart-header">
            <div><div className="chart-title">Warehouse Stock Health</div><div className="chart-subtitle">In-stock vs low stock vs out-of-stock per warehouse</div></div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={whDetail} barSize={22}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="inStock"  fill="#00E676" radius={[4,4,0,0]} name="In Stock" />
              <Bar dataKey="lowStock" fill="#FF9100" radius={[4,4,0,0]} name="Low Stock" />
              <Bar dataKey="outStock" fill="#FF3D57" radius={[4,4,0,0]} name="Out of Stock" />
              <Legend formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{v}</span>} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top items by quantity */}
        <div className="chart-card">
          <div className="chart-header">
            <div><div className="chart-title">Top 8 Items by Quantity</div><div className="chart-subtitle">Highest stock levels</div></div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={topItems} layout="vertical" barSize={18}>
              <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} axisLine={false} tickLine={false} width={110} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="quantity" fill="url(#topGrad)" radius={[0,6,6,0]} />
              <defs>
                <linearGradient id="topGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#448AFF" stopOpacity={0.7}/>
                  <stop offset="100%" stopColor="#00E5FF" stopOpacity={0.9}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
