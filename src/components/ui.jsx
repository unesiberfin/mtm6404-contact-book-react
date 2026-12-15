import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, UsersRound } from 'lucide-react'

export function Avatar({ contact, large = false }) {
  const name = `${contact.firstName || ''} ${contact.lastName || ''}`
  const index = [...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 6
  return (
    <span
      className={`avatar avatar-${index} ${large ? 'avatar-large' : ''}`}
      aria-hidden="true"
    >
      {contact.firstName?.[0] || '?'}
      {contact.lastName?.[0] || ''}
    </span>
  )
}
export function GroupBadge({ group = 'Other' }) {
  return (
    <span
      className={`badge badge-${group.toLowerCase().replace(/[^a-z]/g, '')}`}
    >
      <span />
      {group}
    </span>
  )
}
export function BackLink() {
  return (
    <Link className="back-link" to="/">
      <ArrowLeft size={16} /> All contacts
    </Link>
  )
}
export function EmptyState({
  title = 'No contacts yet',
  description = 'Good connections start with a name. Add your first contact.',
  children,
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <UsersRound size={30} strokeWidth={1.5} />
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </div>
  )
}
export function NotFound({ contact = false }) {
  return (
    <>
      <BackLink />
      <EmptyState
        title={
          contact ? 'This contact isn’t here' : 'A little off the beaten path'
        }
        description={
          contact
            ? 'It may have been deleted, or the link may be incorrect.'
            : 'We couldn’t find that page. Your people are just a click away.'
        }
      >
        <Link className="button button-primary" to="/">
          Back to contacts <ArrowUpRight size={16} />
        </Link>
      </EmptyState>
    </>
  )
}
export function LoadingState() {
  return (
    <div className="loading-state" role="status">
      <span className="spinner" /> Gathering your contacts…
    </div>
  )
}
