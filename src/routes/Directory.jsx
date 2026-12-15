import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowDownAZ,
  ArrowRight,
  ArrowUpRight,
  BookUser,
  ChevronRight,
  Heart,
  LayoutGrid,
  List,
  Plus,
  Search,
  Shapes,
  UsersRound,
  X,
} from 'lucide-react'
import { useContacts } from '../context/ContactsContext'
import { Avatar, EmptyState, GroupBadge, LoadingState } from '../components/ui'
import { filterContacts, groups } from '../data/contacts'
import {
  errorMessage,
  loadSampleContacts,
  storageMode,
} from '../data/repository'

export default function Directory() {
  const { contacts, loading, setNotice } = useContacts()
  const [params, setParams] = useSearchParams()
  const [layout, setLayout] = useState('list')
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const search = params.get('q') || ''
  const group = params.get('group') || ''
  const favorites = params.get('view') === 'favorites'
  const filtered = filterContacts(contacts, search, group, favorites)
  const title = favorites ? 'Favorites' : group ? group : 'All contacts'
  function changeParam(key, value) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  }
  async function importSamples() {
    setImporting(true)
    setError('')
    try {
      await loadSampleContacts()
      setNotice('Twelve new faces, ready to meet.')
    } catch (error) {
      setError(errorMessage(error))
    } finally {
      setImporting(false)
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>
            Your people<span className="heading-dot">.</span>
          </h1>
          <p>A little space for the connections that matter.</p>
        </div>
        <Link to="/contacts/new" className="button button-primary">
          <Plus size={18} /> New contact
        </Link>
      </div>
      <div className="summary-grid">
        <Link to="/" className="summary-card">
          <span className="stat-icon stat-peach">
            <UsersRound size={22} strokeWidth={1.7} />
          </span>
          <div>
            <span className="stat-label">Total contacts</span>
            <strong>{contacts.length.toString().padStart(2, '0')}</strong>
          </div>
          <ArrowUpRight className="stat-arrow" size={17} />
          <span className="stat-caption">A growing circle of good people</span>
        </Link>
        <Link to="/?view=favorites" className="summary-card">
          <span className="stat-icon stat-pink">
            <Heart size={22} strokeWidth={1.7} />
          </span>
          <div>
            <span className="stat-label">Your favorites</span>
            <strong>
              {contacts
                .filter((c) => c.favorite)
                .length.toString()
                .padStart(2, '0')}
            </strong>
          </div>
          <ArrowUpRight className="stat-arrow" size={17} />
          <span className="stat-caption">
            Your closest connections, a click away
          </span>
        </Link>
        <a href="#directory-heading" className="summary-card">
          <span className="stat-icon stat-green">
            <Shapes size={22} strokeWidth={1.7} />
          </span>
          <div>
            <span className="stat-label">Contact groups</span>
            <strong>
              {new Set(contacts.map((c) => c.group || 'Other')).size
                .toString()
                .padStart(2, '0')}
            </strong>
          </div>
          <ArrowUpRight className="stat-arrow" size={17} />
          <span className="stat-caption">
            A place for every part of your life
          </span>
        </a>
      </div>
      <section className="directory" aria-labelledby="directory-heading">
        <div className="directory-title">
          <div>
            <h2 id="directory-heading">{title}</h2>
            <span className="count-pill">{filtered.length}</span>
          </div>
          <span className="sort-label">
            <ArrowDownAZ size={16} /> Last name, A–Z
          </span>
        </div>
        <div className="directory-toolbar">
          <div className="search-field">
            <Search size={19} />
            <input
              type="search"
              aria-label="Search contacts by name"
              placeholder="Find a familiar name…"
              value={search}
              onChange={(event) => changeParam('q', event.target.value)}
            />
            {search ? (
              <button
                className="icon-button"
                aria-label="Clear search"
                onClick={() => changeParam('q', '')}
              >
                <X size={16} />
              </button>
            ) : (
              <span className="search-hint">Search by name</span>
            )}
          </div>
          <select
            aria-label="Filter by group"
            value={group}
            onChange={(event) => changeParam('group', event.target.value)}
          >
            <option value="">All groups</option>
            {groups.map((group) => (
              <option key={group}>{group}</option>
            ))}
          </select>
          <div className="layout-toggle" aria-label="Display layout">
            <button
              aria-label="List view"
              aria-pressed={layout === 'list'}
              className={layout === 'list' ? 'selected' : ''}
              onClick={() => setLayout('list')}
            >
              <List size={18} />
            </button>
            <button
              aria-label="Grid view"
              aria-pressed={layout === 'grid'}
              className={layout === 'grid' ? 'selected' : ''}
              onClick={() => setLayout('grid')}
            >
              <LayoutGrid size={17} />
            </button>
          </div>
        </div>
        {error && (
          <p role="alert" className="inline-error">
            {error}
          </p>
        )}
        {loading ? (
          <LoadingState />
        ) : !filtered.length ? (
          <EmptyState
            title={contacts.length ? 'No familiar faces here… yet' : undefined}
            description={
              contacts.length
                ? 'Try another name or clear your filters to find your people.'
                : undefined
            }
          >
            {contacts.length ? (
              <button
                className="button button-secondary"
                onClick={() => setParams({})}
              >
                Clear all filters
              </button>
            ) : (
              <div className="empty-actions">
                <Link className="button button-primary" to="/contacts/new">
                  <Plus size={17} />
                  Add a contact
                </Link>
                {storageMode === 'cloud' && (
                  <button
                    disabled={importing}
                    className="button button-secondary"
                    onClick={importSamples}
                  >
                    {importing ? 'Importing…' : 'Load sample contacts'}
                  </button>
                )}
              </div>
            )}
          </EmptyState>
        ) : layout === 'list' ? (
          <div className="table-scroll">
            <table className="contacts-table">
              <thead>
                <tr>
                  <th scope="col">
                    NAME <ArrowDownAZ size={13} />
                  </th>
                  <th scope="col">EMAIL ADDRESS</th>
                  <th scope="col" className="phone-column">
                    PHONE NUMBER
                  </th>
                  <th scope="col">GROUP</th>
                  <th scope="col">
                    <span className="sr-only">View contact</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((contact) => (
                  <tr key={contact.id}>
                    <td>
                      <Link
                        to={`/contacts/${contact.id}`}
                        className="contact-name"
                      >
                        <Avatar contact={contact} />
                        <span>
                          <strong>
                            {contact.firstName} {contact.lastName}
                            {contact.favorite && (
                              <Heart
                                className="tiny-heart"
                                size={11}
                                fill="currentColor"
                              />
                            )}
                          </strong>
                          <span className="contact-subtitle">
                            {contact.company ||
                              contact.jobTitle ||
                              'A good connection'}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td>
                      <a
                        className="muted-link"
                        href={`mailto:${contact.email}`}
                      >
                        {contact.email}
                      </a>
                    </td>
                    <td className="phone-column">
                      <a
                        className="muted-link"
                        href={`tel:${(contact.phone || '').replace(/[^+\d]/g, '')}`}
                      >
                        {contact.phone || '—'}
                      </a>
                    </td>
                    <td>
                      <GroupBadge group={contact.group} />
                    </td>
                    <td>
                      <Link
                        className="row-arrow"
                        to={`/contacts/${contact.id}`}
                        aria-label={`View ${contact.firstName} ${contact.lastName}`}
                      >
                        <ChevronRight size={18} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="contacts-grid">
            {filtered.map((contact) => (
              <Link
                className="contact-grid-card"
                key={contact.id}
                to={`/contacts/${contact.id}`}
              >
                <div className="grid-card-top">
                  <Avatar contact={contact} />
                  {contact.favorite && (
                    <Heart
                      size={16}
                      className="favorite-heart"
                      fill="currentColor"
                    />
                  )}
                </div>
                <h3>
                  {contact.firstName} {contact.lastName}
                </h3>
                <p>{contact.email}</p>
                <div>
                  <GroupBadge group={contact.group} />
                  <ArrowUpRight size={17} />
                </div>
              </Link>
            ))}
          </div>
        )}
        {!!filtered.length && (
          <div className="table-footer">
            <span>
              Showing {filtered.length} of {contacts.length} contacts
            </span>
          </div>
        )}
      </section>
      <div className="directory-note">
        <BookUser size={17} />
        <span>Keep all your contacts together</span>
        <Link to="/contacts/new">
          Add someone new <ArrowRight size={15} />
        </Link>
      </div>
    </>
  )
}
