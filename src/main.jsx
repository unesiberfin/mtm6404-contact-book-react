import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Directory from './routes/Directory'
import ContactDetails from './routes/ContactDetails'
import ContactForm from './routes/ContactForm'
import { ContactsProvider } from './context/ContactsContext'
import { NotFound } from './components/ui'
import './index.css'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Directory /> },
      { path: 'contacts/new', element: <ContactForm /> },
      { path: 'contacts/:id', element: <ContactDetails /> },
      { path: 'contacts/:id/edit', element: <ContactForm edit /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ContactsProvider>
      <RouterProvider router={router} />
    </ContactsProvider>
  </React.StrictMode>,
)
