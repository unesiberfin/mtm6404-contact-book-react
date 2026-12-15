import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check, Heart, Info, Plus, Sprout, UserRound } from 'lucide-react'
import { useContacts } from '../context/ContactsContext'
import {
  Avatar,
  BackLink,
  GroupBadge,
  LoadingState,
  NotFound,
} from '../components/ui'
import { emptyContact, groups, validateContact } from '../data/contacts'
import { errorMessage } from '../data/repository'

export default function ContactForm({ edit = false }) {
  const { id } = useParams()
  const { contacts, loading } = useContacts()
  const contact = contacts.find((c) => c.id === id)
  if (loading) return <LoadingState />
  if (edit && !contact) return <NotFound contact />
  return <FormContent key={edit ? id : 'new'} contact={edit ? contact : null} />
}
function FormContent({ contact }) {
  const edit = Boolean(contact)
  const [form, setForm] = useState({ ...emptyContact, ...contact })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { create, update } = useContacts()
  const navigate = useNavigate()
  function changeHandler(event) {
    const { name, value, type, checked } = event.target
    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const data = validateContact(form)
      const id = edit
        ? (await update(contact.id, data), contact.id)
        : await create(data)
      navigate(`/contacts/${id}`)
    } catch (error) {
      setError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <BackLink />
      <div className="page-heading form-heading">
        <div>
          <div className="eyebrow">
            {edit ? 'A LITTLE UPDATE' : 'ROOM FOR ONE MORE'}
          </div>
          <h1>
            {edit ? 'Edit contact' : 'A new connection'}
            <span className="heading-dot">.</span>
          </h1>
          <p>
            {edit
              ? 'Keep the details as up to date as your friendship.'
              : 'Every good connection starts with a hello.'}
          </p>
        </div>
      </div>
      <div className="form-layout">
        <form className="contact-form" onSubmit={submit}>
          <fieldset disabled={busy}>
            <div className="section-heading">
              <span className="section-icon">
                <UserRound size={20} />
              </span>
              <div>
                <h2>The essentials</h2>
                <p>A name and an email are all you need.</p>
              </div>
              <span className="required-note">* Required</span>
            </div>
            <div className="form-fields">
              <Field
                label="First name"
                name="firstName"
                value={form.firstName}
                onChange={changeHandler}
                required
                autoComplete="given-name"
                placeholder="e.g. Alex"
              />
              <Field
                label="Last name"
                name="lastName"
                value={form.lastName}
                onChange={changeHandler}
                required
                autoComplete="family-name"
                placeholder="e.g. Morgan"
              />
              <Field
                label="Email address"
                name="email"
                value={form.email}
                onChange={changeHandler}
                required
                type="email"
                autoComplete="email"
                placeholder="alex@example.com"
              />
              <Field
                label="Phone number"
                name="phone"
                value={form.phone}
                onChange={changeHandler}
                type="tel"
                autoComplete="tel"
                placeholder="(613) 555-0100"
              />
            </div>
            <div className="form-section-divider" />
            <div className="section-heading">
              <span className="section-icon">
                <Plus size={20} />
              </span>
              <div>
                <h2>A little more about them</h2>
                <p>The details that make staying in touch easier.</p>
              </div>
            </div>
            <div className="form-fields">
              <Field
                label="Company"
                name="company"
                value={form.company}
                onChange={changeHandler}
                autoComplete="organization"
                placeholder="Where they work"
              />
              <Field
                label="Job title"
                name="jobTitle"
                value={form.jobTitle}
                onChange={changeHandler}
                autoComplete="organization-title"
                placeholder="What they do"
              />
              <label className="field">
                Group
                <select
                  aria-label="Group"
                  name="group"
                  value={form.group}
                  onChange={changeHandler}
                >
                  {groups.map((group) => (
                    <option key={group}>{group}</option>
                  ))}
                </select>
              </label>
              <Field
                label="Birthday"
                name="birthday"
                value={form.birthday}
                onChange={changeHandler}
                type="date"
              />
              <Field
                label="Address"
                name="address"
                value={form.address}
                onChange={changeHandler}
                autoComplete="street-address"
                placeholder="City, street, or somewhere they call home"
                wide
              />
              <label className="field field-wide">
                Notes
                <textarea
                  aria-label="Notes"
                  name="notes"
                  value={form.notes}
                  onChange={changeHandler}
                  rows="4"
                  maxLength="4000"
                  placeholder="A coffee order, a shared memory, something worth remembering…"
                />
              </label>
              <label className="favorite-checkbox field-wide">
                <input
                  type="checkbox"
                  name="favorite"
                  checked={form.favorite}
                  onChange={changeHandler}
                />
                <Heart size={17} />
                <span>
                  Add to favorites
                  <small>Keep this connection a little closer.</small>
                </span>
              </label>
            </div>
            {error && (
              <p role="alert" className="inline-error">
                {error}
              </p>
            )}
            <div className="form-actions">
              <Link
                className={`button button-secondary ${busy ? 'disabled' : ''}`}
                aria-disabled={busy}
                tabIndex={busy ? -1 : undefined}
                onClick={(event) => {
                  if (busy) event.preventDefault()
                }}
                to={edit ? `/contacts/${contact.id}` : '/'}
              >
                Cancel
              </Link>
              <button type="submit" className="button button-primary">
                {busy ? (
                  <>
                    <span className="spinner" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Check size={17} />
                    {edit ? 'Save changes' : 'Save contact'}
                  </>
                )}
              </button>
            </div>
          </fieldset>
        </form>
        <aside className="form-aside">
          <div className="preview-card">
            <span className="eyebrow">A NEW FACE IN YOUR CIRCLE</span>
            <Avatar contact={form} large />
            <h2>
              {form.firstName || form.lastName
                ? `${form.firstName} ${form.lastName}`
                : 'Your next connection'}
            </h2>
            <p>{form.email || 'Their details will appear here'}</p>
            <GroupBadge group={form.group} />
            <div className="preview-card-bottom">
              <Sprout size={21} />
              Good connections grow from here.
            </div>
          </div>
          <div className="form-tip">
            <Info size={18} />
            <p>
              A few thoughtful details go a long way. Add a note to pick up
              right where you left off.
            </p>
          </div>
        </aside>
      </div>
    </>
  )
}
function Field({ label, wide, ...props }) {
  return (
    <label className={`field ${wide ? 'field-wide' : ''}`}>
      <span>
        {label}
        {props.required && <span className="required-star"> *</span>}
      </span>
      <input maxLength={props.type === 'email' ? 254 : 200} {...props} />
    </label>
  )
}
