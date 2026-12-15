import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  ArrowUpRight,
  BookUser,
  Check,
  ChevronRight,
  Cloud,
  Flower2,
  Heart,
  Menu,
  PanelLeftClose,
  Sprout,
  UsersRound,
  X,
} from 'lucide-react'
import { useContacts } from './context/ContactsContext'
import { storageMode } from './data/repository'
import { groups } from './data/contacts'

export default function App() {
  const { contacts, loading, error, notice, setNotice } = useContacts()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const mainRef = useRef(null)
  const favorites = contacts.filter((c) => c.favorite).length
  const isDirectory = location.pathname === '/'
  useEffect(() => {
    setMenuOpen(false)
  }, [location.key])
  useEffect(() => {
    if (!menuOpen) return
    const close = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menuOpen])
  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
    document.title = `${location.pathname.includes('/new') ? 'New contact' : location.pathname.includes('/edit') ? 'Edit contact' : location.pathname === '/' ? 'Contacts' : 'Contact details'} · Your Book`
  }, [location.pathname])
  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {menuOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <aside
        className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}
        aria-label="Main navigation"
      >
        <Link className="brand" to="/">
          <span className="brand-mark">
            <Flower2 size={28} strokeWidth={1.7} />
          </span>
          <span className="brand-name">Your Book</span>
        </Link>
        <button
          className="mobile-close icon-button"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        >
          <PanelLeftClose size={20} />
        </button>
        <nav className="primary-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive && !location.search ? 'nav-item active' : 'nav-item'
            }
          >
            <BookUser size={19} />
            All contacts<span className="nav-count">{contacts.length}</span>
          </NavLink>
          <Link
            to="/?view=favorites"
            className={`nav-item ${isDirectory && new URLSearchParams(location.search).get('view') === 'favorites' ? 'active' : ''}`}
          >
            <Heart size={19} />
            Favorites<span className="nav-count">{favorites}</span>
          </Link>
        </nav>
        <div className="workspace-label groups-label">
          YOUR GROUPS <UsersRound size={14} />
        </div>
        <nav className="group-nav" aria-label="Contact groups">
          {groups.map((group) => (
            <Link
              key={group}
              to={`/?group=${group}`}
              className={`nav-item ${isDirectory && new URLSearchParams(location.search).get('group') === group ? 'active' : ''}`}
            >
              <span className={`group-dot dot-${group.toLowerCase()}`} />
              {group}
              <span className="nav-count">
                {contacts.filter((c) => c.group === group).length}
              </span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="connection-card">
            <div className="sprout-art">
              <Sprout size={45} strokeWidth={1.2} />
              <span className="art-spark">✳</span>
            </div>
            <h3>
              People make life
              <br />a little brighter.
            </h3>
            <p>Keep your connections close.</p>
            <Link to="/contacts/new">
              Make a new connection <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="storage-status">
            <span
              className={`status-dot ${storageMode === 'cloud' ? 'cloud-dot' : ''}`}
            />
            <div>
              <strong>
                {storageMode === 'cloud'
                  ? error
                    ? 'Connection needs attention'
                    : loading
                      ? 'Connecting to Firestore'
                      : 'Connected to Firestore'
                  : storageMode === 'preview'
                    ? 'Preview mode'
                    : 'Setup incomplete'}
              </strong>
              <span>
                {storageMode === 'cloud'
                  ? error
                    ? 'Check Firebase settings'
                    : loading
                      ? 'Gathering your contacts'
                      : 'Your contacts, in sync'
                  : storageMode === 'preview'
                    ? 'Saved in this browser'
                    : 'Check Firebase configuration'}
              </span>
            </div>
            {storageMode === 'cloud' ? (
              <Cloud size={17} />
            ) : (
              <BookUser size={17} />
            )}
          </div>
        </div>
      </aside>
      <div className="page-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="mobile-menu icon-button"
              aria-label="Open navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={21} />
            </button>
            <span>My workspace</span>
            <ChevronRight size={13} />
            <Link to="/">Contact book</Link>
          </div>
          <div className="topbar-right">
            <span className="personal-label">
              <span /> A space for your people
            </span>
            <span className="user-avatar" aria-label="Your personal workspace">
              Y
            </span>
          </div>
        </header>
        <main id="main" ref={mainRef} tabIndex={-1}>
          {error ? (
            <div role="alert" className="error-banner">
              <strong>We couldn’t load your contacts.</strong>
              <p>{error}</p>
              <button
                className="button button-secondary"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
        <footer className="page-footer">
          Meet more people, add more contacts.
        </footer>
      </div>
      {notice && (
        <div className="toast" role="status">
          <Check size={18} />
          <span>{notice}</span>
          <button
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={() => setNotice('')}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
