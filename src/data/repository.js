import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  writeBatch,
  getDocs,
} from 'firebase/firestore'
import db, { authenticate, hasFirebaseConfig, hasPartialConfig } from '../db'
import { sampleContacts, validateContact } from './contacts'

const storageKey = 'gather-preview-contacts-v1'
let previewContacts
const listeners = new Set()
export const storageMode = hasFirebaseConfig
  ? 'cloud'
  : hasPartialConfig
    ? 'invalid'
    : 'preview'

function readPreview() {
  if (previewContacts) return previewContacts
  const saved = localStorage.getItem(storageKey)
  previewContacts = saved
    ? JSON.parse(saved)
    : sampleContacts.map((c) => ({ ...c }))
  if (!Array.isArray(previewContacts))
    throw new Error(
      'Preview data could not be read. Clear this site’s browser storage to start again.',
    )
  return previewContacts
}
function savePreview(next) {
  // Persist before updating the interface, so failed writes never look successful.
  localStorage.setItem(storageKey, JSON.stringify(next))
  previewContacts = next
  listeners.forEach((listener) => listener([...next]))
}
export async function subscribeContacts(onData, onError) {
  if (storageMode === 'invalid')
    throw new Error(
      'Firebase configuration is incomplete. Complete all required values in .env.local and restart the server.',
    )
  if (storageMode === 'cloud') {
    await authenticate()
    return onSnapshot(
      collection(db, 'contacts'),
      (snapshot) => {
        onData(
          snapshot.docs.map((document) => ({
            ...document.data(),
            id: document.id,
          })),
        )
      },
      onError,
    )
  }
  onData([...readPreview()])
  listeners.add(onData)
  const sync = (event) => {
    if (event.key !== storageKey) return
    try {
      previewContacts = undefined
      onData([...readPreview()])
    } catch (error) {
      onError(error)
    }
  }
  window.addEventListener('storage', sync)
  return () => {
    listeners.delete(onData)
    window.removeEventListener('storage', sync)
  }
}
export async function createContact(data) {
  const contact = validateContact(data)
  if (storageMode === 'cloud')
    return (await addDoc(collection(db, 'contacts'), contact)).id
  if (storageMode !== 'preview')
    throw new Error('Complete your Firebase configuration first.')
  const id = crypto.randomUUID()
  savePreview([...readPreview(), { ...contact, id }])
  return id
}
export async function editContact(id, data) {
  const contact = validateContact(data)
  if (storageMode === 'cloud')
    return updateDoc(doc(db, 'contacts', id), contact)
  if (storageMode !== 'preview')
    throw new Error('Complete your Firebase configuration first.')
  if (!readPreview().some((c) => c.id === id))
    throw new Error('This contact no longer exists.')
  savePreview(
    readPreview().map((c) => (c.id === id ? { ...c, ...contact } : c)),
  )
}
export async function removeContact(id) {
  if (storageMode === 'cloud') return deleteDoc(doc(db, 'contacts', id))
  if (storageMode !== 'preview')
    throw new Error('Complete your Firebase configuration first.')
  savePreview(readPreview().filter((c) => c.id !== id))
}
export async function loadSampleContacts() {
  if (storageMode !== 'cloud')
    throw new Error('Sample import is only available with Firebase configured.')
  await authenticate()
  const existing = await getDocs(collection(db, 'contacts'))
  if (!existing.empty)
    throw new Error(
      'Sample contacts can only be imported into an empty contact book.',
    )
  const batch = writeBatch(db)
  sampleContacts.forEach(({ id, ...data }) =>
    batch.set(doc(db, 'contacts', id), data),
  )
  await batch.commit()
}
export function errorMessage(error) {
  if (error.code === 'permission-denied')
    return 'Firestore denied access. Check the contacts collection rules in your Firebase console.'
  if (
    error.code === 'auth/operation-not-allowed' ||
    error.code === 'auth/admin-restricted-operation'
  )
    return 'Enable Anonymous sign-in under Firebase Authentication → Sign-in method, then reload.'
  if (
    error.code === 'unavailable' ||
    error.code === 'auth/network-request-failed'
  )
    return 'We couldn’t reach Firebase. Check your connection and try again.'
  return error.message || 'Something went wrong. Please try again.'
}
