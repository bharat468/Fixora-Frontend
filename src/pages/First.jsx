
import { Outlet } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'

export default function First() {
  return (
    <div className="min-h-screen bg-[#f5f8fc] text-slate-900">
      <Header />
      <Outlet />
      <Footer />
    </div>
  )
}
