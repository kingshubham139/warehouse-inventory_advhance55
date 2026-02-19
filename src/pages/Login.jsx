import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authenticate, logActivity } from '../utils/storage'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

const DEMO = {
  admin: { username: 'admin', password: 'admin123' },
  staff: { username: 'staff', password: 'staff123' },
}

export default function Login() {
  const navigate  = useNavigate()
  const { login } = useAuth()
  const { show }  = useToast()
  const [role,    setRole]    = useState('admin')
  const [form,    setForm]    = useState(DEMO.admin)
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [pwShow,  setPwShow]  = useState(false)

  const handleRoleClick = (r) => { setRole(r); setForm(DEMO[r]); setError('') }
  const handleChange    = (e) => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setError('') }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.username.trim() || !form.password) { setError('Please enter both username and password.'); return }
    setLoading(true)
    setTimeout(() => {
      const user = authenticate(form.username, form.password)
      if (user) {
        login(user)
        logActivity('login', `${user.displayName} signed in as ${user.role}`)
        show(`Welcome back, ${user.displayName}! 👋`, 'success')
        navigate('/dashboard')
      } else {
        setError('Invalid username or password.')
        setLoading(false)
      }
    }, 650)
  }

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="login-logo">
          <div className="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
          </div>
          <h1>Ware<span>Pro</span></h1>
        </div>

        <p className="login-subtitle">Enterprise Inventory Management System · v3.0</p>

        <div style={{ marginBottom: 20 }}>
          <div className="form-label" style={{ marginBottom: 8 }}>Login as</div>
          <div className="role-selector">
            <button type="button" className={`role-btn ${role === 'admin' ? 'active admin' : ''}`} onClick={() => handleRoleClick('admin')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:14,height:14}}><path d="M12 2l3 6.5L22 10l-5 4.9L18.1 22 12 18.5 5.9 22 7 14.9 2 10l7-1.5z"/></svg>
              Admin
            </button>
            <button type="button" className={`role-btn ${role === 'staff' ? 'active staff' : ''}`} onClick={() => handleRoleClick('staff')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:14,height:14}}><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Staff
            </button>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="username">Username</label>
            <input id="username" name="username" type="text" autoComplete="username"
              className="form-input" placeholder="Enter username"
              value={form.username} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <input id="password" name="password" type={pwShow ? 'text' : 'password'} autoComplete="current-password"
                className="form-input" placeholder="Enter password"
                value={form.password} onChange={handleChange}
                style={{ paddingRight: 42 }} />
              <button type="button" onClick={() => setPwShow(v => !v)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                {pwShow
                  ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:15,height:15}}><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:15,height:15}}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                }
              </button>
            </div>
          </div>

          {error && (
            <div style={{ background: 'var(--red-dim)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: 13, color: 'var(--red)' }}>
              ⚠ {error}
            </div>
          )}

          <div className="login-creds">
            Admin: <span>admin</span> / <span>admin123</span><br/>
            Staff: <span>staff</span> / <span>staff123</span>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading
              ? <><span style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: 8 }}>◐</span> Signing in…</>
              : `Sign in as ${role}`
            }
          </button>
        </form>

        <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
      </div>
    </div>
  )
}
