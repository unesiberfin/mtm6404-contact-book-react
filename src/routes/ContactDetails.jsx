import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Cake,
  Heart,
  Mail,
  MapPin,
  Pencil,
  Phone,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react'
import { useContacts } from '../context/ContactsContext'
import {
  Avatar,
  BackLink,
  GroupBadge,
  LoadingState,
  NotFound,
} from '../components/ui'
import { errorMessage } from '../data/repository'

export default function ContactDetails() {
  const { id } = useParams()
  const { contacts, loading, update, remove } = useContacts()
  const contact = contacts.find((c) => c.id === id)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const dialogRef = useRef(null)
  const navigate = useNavigate()
  if (loading) return <LoadingState />
  if (!contact) return <NotFound contact />
  async function toggleFavorite() {
    setBusy(true)
    setError('')
    try {
      await update(id, { ...contact, favorite: !contact.favorite })
    } catch (error) {
      setError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }
  async function deleteContact() {
    setBusy(true)
    setError('')
    try {
      await remove(id)
      navigate('/')
    } catch (error) {
      setError(errorMessage(error))
      dialogRef.current?.close()
    } finally {
      setBusy(false)
    }
  }
  const knownFields = [
    'id',
    'firstName',
    'lastName',
    'email',
    'phone',
    'group',
    'favorite',
    'company',
    'jobTitle',
    'address',
    'birthday',
    'notes',
  ]
  const extraFields = Object.entries(contact).filter(
    ([key]) => !knownFields.includes(key),
  )
  return (
    <>
      <BackLink />
      <div className="page-heading detail-heading">
        <div>
          <div className="eyebrow">A FACE IN YOUR CIRCLE</div>
          <h1>
            Contact details<span className="heading-dot">.</span>
          </h1>
          <p>The little details that keep you connected.</p>
        </div>
        <Link to={`/contacts/${id}/edit`} className="button button-primary">
          <Pencil size={16} /> Edit contact
        </Link>
      </div>
      {error && (
        <p role="alert" className="inline-error">
          {error}
        </p>
      )}
      <div className="details-layout">
        <section className="profile-card">
          <div className="profile-cover">
            <span />
            <span />
            <span />
          </div>
          <Avatar contact={contact} large />
          <h2>
            {contact.firstName} {contact.lastName}
          </h2>
          <p>
            {[contact.jobTitle, contact.company].filter(Boolean).join(' at ') ||
              'A good connection'}
          </p>
          <GroupBadge group={contact.group} />
          <div className="profile-actions">
            <a
              className="button button-primary"
              href={`mailto:${contact.email}`}
            >
              <Mail size={16} />
              Say hello
              <ArrowUpRight size={15} />
            </a>
            <button
              className={`button button-secondary ${contact.favorite ? 'is-favorite' : ''}`}
              disabled={busy}
              onClick={toggleFavorite}
            >
              <Heart
                size={16}
                fill={contact.favorite ? 'currentColor' : 'none'}
              />
              {contact.favorite ? 'In your favorites' : 'Add to favorites'}
            </button>
          </div>
          <div className="profile-caption">Good people. A little closer.</div>
        </section>
        <div className="details-panels">
          <section className="information-card">
            <div className="section-heading">
              <span className="section-icon">
                <BookContactIcon />
              </span>
              <div>
                <h2>Contact information</h2>
                <p>Every way to keep in touch.</p>
              </div>
            </div>
            <dl className="information-list">
              <DetailItem icon={Mail} title="Email address">
                <a href={`mailto:${contact.email}`}>
                  {contact.email}
                  <ArrowUpRight size={14} />
                </a>
              </DetailItem>
              <DetailItem icon={Phone} title="Phone number">
                {contact.phone ? (
                  <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>
                    {contact.phone}
                  </a>
                ) : (
                  'Not added'
                )}
              </DetailItem>
              <DetailItem icon={BriefcaseBusiness} title="Company">
                {contact.company || 'Not added'}
              </DetailItem>
              <DetailItem icon={BriefcaseBusiness} title="Job title">
                {contact.jobTitle || 'Not added'}
              </DetailItem>
              <DetailItem icon={MapPin} title="Address">
                {contact.address || 'Not added'}
              </DetailItem>
              <DetailItem icon={Cake} title="Birthday">
                {contact.birthday
                  ? new Date(`${contact.birthday}T12:00:00`).toLocaleDateString(
                      'en-CA',
                      { year: 'numeric', month: 'long', day: 'numeric' },
                    )
                  : 'Not added'}
              </DetailItem>
              {extraFields.map(([key, value]) => (
                <DetailItem
                  key={key}
                  icon={StickyNote}
                  title={key.replace(/([A-Z])/g, ' $1')}
                >
                  {typeof value === 'object'
                    ? JSON.stringify(value)
                    : String(value)}
                </DetailItem>
              ))}
            </dl>
          </section>
          <section className="information-card notes-card">
            <div className="section-heading">
              <span className="section-icon">
                <StickyNote size={19} />
              </span>
              <div>
                <h2>A little to remember</h2>
                <p>The things that make them, them.</p>
              </div>
            </div>
            <p className="notes-content">
              {contact.notes ||
                'No notes yet. Add a favorite coffee order, a shared memory, or something to ask about next time.'}
            </p>
          </section>
          <div className="delete-zone">
            <span>Sometimes our circles change.</span>
            <button
              className="text-button danger-text"
              disabled={busy}
              onClick={() => dialogRef.current.showModal()}
            >
              <Trash2 size={15} />
              Delete contact
            </button>
          </div>
        </div>
      </div>
      <dialog
        ref={dialogRef}
        className="confirm-dialog"
        onCancel={(event) => {
          if (busy) event.preventDefault()
        }}
        aria-labelledby="delete-title"
      >
        <button
          className="dialog-close icon-button"
          aria-label="Close delete dialog"
          disabled={busy}
          onClick={() => dialogRef.current.close()}
        >
          <X size={19} />
        </button>
        <span className="delete-icon">
          <Trash2 size={25} />
        </span>
        <h2 id="delete-title">Remove this connection?</h2>
        <p>
          <strong>
            {contact.firstName} {contact.lastName}
          </strong>{' '}
          will be permanently deleted from your contact book. This can’t be
          undone.
        </p>
        <div className="dialog-actions">
          <button
            className="button button-secondary"
            disabled={busy}
            onClick={() => dialogRef.current.close()}
            autoFocus
          >
            Keep contact
          </button>
          <button
            className="button button-danger"
            disabled={busy}
            onClick={deleteContact}
          >
            {busy ? 'Deleting…' : 'Yes, delete contact'}
          </button>
        </div>
      </dialog>
    </>
  )
}
function BookContactIcon() {
  return <Mail size={19} />
}
function DetailItem({ icon: Icon, title, children }) {
  return (
    <div className="detail-item">
      <dt>
        <Icon size={17} />
        <span>{title}</span>
      </dt>
      <dd>{children}</dd>
    </div>
  )
}
