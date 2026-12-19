import { useEffect, useState } from 'react'
import { StoreProvider } from './store'
import Launcher from './Launcher'
import CustomerApp from './customer/CustomerApp'
import RiderApp from './rider/RiderApp'
import AdminApp from './admin/AdminApp'

export type Route = 'home' | 'customer' | 'rider' | 'admin'

const read = (): Route => {
  const h = window.location.hash.replace('#/', '')
  return h === 'customer' || h === 'rider' || h === 'admin' ? h : 'home'
}

export function go(r: Route) {
  window.location.hash = r === 'home' ? '/' : `/${r}`
}

export default function App() {
  const [route, setRoute] = useState<Route>(read)
  useEffect(() => {
    const on = () => setRoute(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  useEffect(() => {
    document.title = { home: 'Indian Tawa Fry', customer: 'Indian Tawa Fry · Order', rider: 'Indian Tawa Fry · Delivery Staff', admin: 'Indian Tawa Fry · Admin' }[route]
  }, [route])

  return (
    <StoreProvider>
      {route === 'home' && <Launcher />}
      {route === 'customer' && <CustomerApp />}
      {route === 'rider' && <RiderApp />}
      {route === 'admin' && <AdminApp />}
    </StoreProvider>
  )
}
