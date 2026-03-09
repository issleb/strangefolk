import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const links = [
    { path: '/', label: 'Home' },
    { path: '/story', label: 'Story' },
    { path: '/factions', label: 'Factions' },
    { path: '/types', label: 'Types' },
    { path: '/schticks/bot', label: 'Schticks' },
    { path: '/skills', label: 'Skills' },
    { path: '/about', label: 'About' },
  ]

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="header-logo">
          <img src="./images/logo3.gif" alt="Strange Folk" />
          <span>Strange Folk</span>
        </Link>
        <button
          className="nav-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? '\u2715' : '\u2630'}
        </button>
        <nav className={`nav-links${menuOpen ? ' open' : ''}`}>
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={isActive(link.path.startsWith('/schticks') ? '/schticks' : link.path) ? 'active' : ''}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
