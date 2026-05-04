import { Link } from 'react-router-dom'
import logo from '../assets/Fixora.png'

export default function Footer() {
  return (
    <footer id="contact" className="mt-12 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img src={logo} alt="Fixora" className="h-12 w-12 rounded-2xl object-contain" />
            <div>
              <p className="text-lg font-semibold text-slate-900">Fixora</p>
              <p className="text-xs uppercase tracking-[0.3em] text-sky-600">Local services, instantly</p>
            </div>
          </div>
          <p className="max-w-sm text-sm leading-6 text-slate-600">
            Connect with trusted technicians, plumbers, electricians, and repair experts in minutes.
          </p>
        </div>

        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Quick links</p>
          <div className="grid grid-cols-2 gap-3 text-sm text-slate-600">
            <Link to="/services" className="transition hover:text-slate-900">Services</Link>
            <Link to="/providers" className="transition hover:text-slate-900">Providers</Link>
            <Link to="/bookings" className="transition hover:text-slate-900">Bookings</Link>
            <Link to="/dashboard" className="transition hover:text-slate-900">Dashboard</Link>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Need help fast?</p>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Call, book, or request a visit. We keep the process short so customers can get support without delays.
          </p>
          <a
            href="mailto:support@fixora.local"
            className="mt-5 inline-flex rounded-full bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600"
          >
            support@fixora.local
          </a>
        </div>
      </div>
    </footer>
  )
}
