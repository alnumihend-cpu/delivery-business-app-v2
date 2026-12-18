import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function SiteNav() {
  const { user, signOut } = useAuth()

  return (
    <nav className="site-nav" aria-label="Main navigation">
      <NavLink className="site-brand" to="/" end>
        <span className="site-brand-mark" aria-hidden="true">DB</span>
        <span>Delivery Business</span>
      </NavLink>
      <div className="site-nav-links">
        <NavLink to="/business" className={({ isActive }) => isActive ? 'is-active' : ''}>
          Business Portal
        </NavLink>
        <NavLink to="/retailer" className={({ isActive }) => isActive ? 'is-active' : ''}>
          Retailer Portal
        </NavLink>
      </div>
      {user && (
        <div className="site-user-menu">
          <span>{user.name} · {user.role}</span>
          <button type="button" onClick={signOut}>Sign out</button>
        </div>
      )}
    </nav>
  )
}

export default SiteNav
