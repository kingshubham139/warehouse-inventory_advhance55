import { useTheme } from '../context/ThemeContext'
import { useNavigate } from 'react-router-dom'

const SearchIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
const MenuIcon   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
const MoonIcon   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
const SunIcon    = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
const BellIcon   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>

export default function Topbar({ title, onMenuClick, globalSearch, onGlobalSearch, lowStockCount }) {
  const { toggle, isDark } = useTheme()
  const navigate = useNavigate()

  const parts = title.split(' ')
  const first = parts.slice(0, -1).join(' ')
  const last  = parts[parts.length - 1]

  return (
    <div className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenuClick} aria-label="Toggle menu">
        <MenuIcon />
      </button>

      <div className="topbar-title">
        {first ? <>{first} <span>{last}</span></> : <span>{last}</span>}
      </div>

      <div className="topbar-actions">
        <div className="topbar-search">
          <SearchIcon />
          <input
            type="text" value={globalSearch}
            onChange={e => onGlobalSearch(e.target.value)}
            placeholder="Quick search…"
            aria-label="Global search"
          />
        </div>

        <button
          className={`icon-btn ${lowStockCount > 0 ? 'has-alerts' : ''}`}
          onClick={() => navigate('/alerts')}
          title={`${lowStockCount} low stock alert${lowStockCount !== 1 ? 's' : ''}`}
          aria-label="Stock alerts"
        >
          <BellIcon />
          {lowStockCount > 0 && <span className="notif-dot" />}
        </button>

        <button className="icon-btn" onClick={toggle} title={isDark ? 'Light mode' : 'Dark mode'} aria-label="Toggle theme">
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </div>
  )
}
