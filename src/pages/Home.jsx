import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import logoImage from '../assets/Fixora.png';
import { getPopularProviders, getServices } from '../lib/api';
import { formatCurrency } from '../lib/format';
import { useToast } from '../context/ToastContext';

const steps = [
  {
    title: 'Choose a service',
    text: 'Browse services and compare the offerings before you book.',
  },
  {
    title: 'Pick a trusted provider',
    text: 'See ratings, experience, and pricing in one clean view.',
  },
  {
    title: 'Schedule the visit',
    text: 'Book a time that works and track the request from your dashboard.',
  },
];

export default function Home() {
  const toast = useToast();
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [servicesResponse, providersResponse] = await Promise.all([
          getServices(),
          getPopularProviders(),
        ]);

        if (!active) {
          return;
        }

        setServices(servicesResponse.data || []);
        setProviders(providersResponse.data || []);
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
          toast.error('Failed to load home data', requestError.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadHomeData();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="overflow-hidden">
      <section className="relative">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.16),_transparent_34%),radial-gradient(circle_at_top_right,_rgba(59,130,246,0.12),_transparent_28%),linear-gradient(180deg,_#f8fbff_0%,_#eef6ff_100%)]" />
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-16">
          <div className="flex flex-col justify-center">
            <p className="inline-flex w-fit rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700">
              Real services. Real booking flow.
            </p>
            <h1 className="mt-6 max-w-2xl text-4xl font-black tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Professional home services, instantly connected and verified.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Find trusted technicians, plumbers, electricians, and repair experts in minutes. Book appointments, track progress, and pay securely—all in one place.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/services" className="rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-600">
                Explore services
              </Link>
              <Link to="/auth" className="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-sky-200 hover:text-sky-700">
                Login or register
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                { value: '5+', label: 'Live service types' },
                { value: '24/7', label: 'Request support' },
                { value: 'API', label: 'Real endpoints' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                  <p className="text-xl font-bold text-slate-900">{stat.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="absolute h-[28rem] w-[28rem] rounded-full bg-sky-200/40 blur-3xl" />
            <div className="relative w-full max-w-xl rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_30px_80px_rgba(15,23,42,0.08)]">
              <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-gradient-to-br from-sky-50 to-white">
                <div className="flex h-[28rem] items-center justify-center p-0 bg-white">
                  <img
                    src={logoImage}
                    alt="Fixora logo"
                    className="max-h-[26rem] max-w-[26rem] object-contain"
                    style={{ imageRendering: 'auto' }}
                  />
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4">
                  <p className="text-sm font-semibold text-sky-700">Instant assignment</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">Requests are routed quickly to nearby providers.</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-900">Clear service flow</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">Simple booking, fast confirmation, and visible status updates.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {error ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            ⚠️ Services temporarily unavailable. The backend API may be offline. Please ensure the backend server is running on port 5000 and try again.
          </div>
        ) : null}

        <div className="grid gap-4 lg:grid-cols-[1.4fr_0.9fr]">
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Services</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">Everything your customers can book right now.</h2>
              </div>
              <Link to="/services" className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
                Open services
              </Link>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {(loading ? Array.from({ length: 6 }) : services).map((service, index) => (
                <div key={service?.id || index} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  {loading ? (
                    <div className="space-y-3">
                      <div className="h-5 w-28 rounded-full bg-slate-200" />
                      <div className="h-4 w-full rounded-full bg-slate-200" />
                      <div className="h-4 w-4/5 rounded-full bg-slate-200" />
                    </div>
                  ) : (
                    <>
                      <p className="text-lg font-semibold text-slate-900">{service.name}</p>
                      <p className="mt-2 text-sm leading-6 text-slate-600 line-clamp-3">{service.description}</p>
                      <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
                        <span>{service.icon || 'Service'}</span>
                        <span>{formatCurrency(service.base_price)}</span>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Popular providers</p>
              <div className="mt-4 space-y-4">
                {loading
                  ? Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                        <div className="h-5 w-32 rounded-full bg-slate-200" />
                        <div className="mt-3 h-4 w-3/4 rounded-full bg-slate-200" />
                      </div>
                    ))
                  : providers.map((provider) => (
                      <div key={provider.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-semibold text-slate-900">{provider.name}</p>
                            <p className="mt-1 text-sm text-slate-600">{provider.service_name}</p>
                          </div>
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            {provider.rating || '4.5'} ★
                          </span>
                        </div>
                        <p className="mt-3 text-sm text-slate-600">{provider.experience || 0} years experience</p>
                        <div className="mt-4 flex items-center justify-between">
                          <p className="text-sm font-semibold text-slate-900">{formatCurrency(provider.price_per_hour)} / hr</p>
                          <Link
                            to={`/bookings?providerId=${provider.id}&serviceId=${provider.service_id || ''}`}
                            className="rounded-full bg-sky-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-sky-600"
                          >
                            Book
                          </Link>
                        </div>
                      </div>
                    ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-sky-50 to-white p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Quick actions</p>
              <div className="mt-4 grid gap-3">
                <Link to="/providers" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  Compare providers by service
                </Link>
                <Link to="/bookings" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  Create a booking request
                </Link>
                <Link to="/dashboard" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                  Open provider dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {steps.map((step, index) => (
            <article key={step.title} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-sky-600">0{index + 1}</p>
              <h3 className="mt-4 text-xl font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{step.text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
