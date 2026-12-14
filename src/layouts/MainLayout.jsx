import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import DemoModeBanner from '../components/DemoModeBanner'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CareerChatbot from '../components/CareerChatbot'

export default function MainLayout() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '')
      const el = document.getElementById(id)
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' })
        }, 60)
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <DemoModeBanner />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CareerChatbot />
    </div>
  )
}
