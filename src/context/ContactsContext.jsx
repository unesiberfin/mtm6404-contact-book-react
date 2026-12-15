import { createContext, useContext, useEffect, useState } from 'react'
import {
  subscribeContacts,
  createContact,
  editContact,
  removeContact,
  errorMessage,
} from '../data/repository'

const ContactsContext = createContext(null)
export function ContactsProvider({ children }) {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => {
    let cancelled = false
    let unsubscribe
    subscribeContacts(
      (data) => {
        if (!cancelled) {
          setContacts(data)
          setLoading(false)
          setError('')
        }
      },
      (error) => {
        if (!cancelled) {
          setError(errorMessage(error))
          setLoading(false)
        }
      },
    )
      .then((stop) => {
        if (cancelled) stop()
        else unsubscribe = stop
      })
      .catch((error) => {
        if (!cancelled) {
          setError(errorMessage(error))
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
      unsubscribe?.()
    }
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 5000)
    return () => clearTimeout(timer)
  }, [notice])
  async function create(data) {
    const id = await createContact(data)
    setContacts((previous) => [
      ...previous.filter((c) => c.id !== id),
      { ...data, id },
    ])
    setNotice('A new connection, all saved.')
    return id
  }
  async function update(id, data) {
    await editContact(id, data)
    setContacts((previous) =>
      previous.map((c) => (c.id === id ? { ...c, ...data } : c)),
    )
    setNotice('Contact updated.')
  }
  async function remove(id) {
    await removeContact(id)
    setContacts((previous) => previous.filter((c) => c.id !== id))
    setNotice('Contact deleted.')
  }
  return (
    <ContactsContext.Provider
      value={{
        contacts,
        loading,
        error,
        notice,
        create,
        update,
        remove,
        setNotice,
      }}
    >
      {children}
    </ContactsContext.Provider>
  )
}
export function useContacts() {
  return useContext(ContactsContext)
}
