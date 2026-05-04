import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  getProviderDashboard,
  getProviderBookings,
  getProviderServices,
  registerProvider,
  updateBookingStatus,
  getServices,
} from '../lib/api';
import { formatCurrency, formatDateTime } from '../lib/format';

const emptyProviderForm = {
  serviceId: '',
  experience: '',
  pricePerHour: '',
};

export default function Dashboard() {
  const { user, isAuthenticated, isProvider, refreshProfile } = useAuth();
  const toast = useToast();
  const [providerStats, setProviderStats] = useState(null);
  const [providerBookings, setProviderBookings] = useState([]);
  const [providerServices, setProviderServices] = useState([]);
  const [availableServices, setAvailableServices] = useState([]);
  const [providerForm, setProviderForm] = useState(emptyProviderForm);
  const [statusDrafts, setStatusDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const providerProfile = user?.providerProfile || null;

  useEffect(() => {
    let active = true;

    const loadServices = async () => {
      try {
        const response = await getServices();
        if (active) {
          setAvailableServices(response.data || []);
          if (!providerForm.serviceId && response.data?.[0]?.id) {
            setProviderForm((current) => ({ ...current, serviceId: String(response.data[0].id) }));
          }
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
          toast.error('Failed to load services', requestError.message);
        }
      }
    };

    loadServices();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      if (!isAuthenticated || !providerProfile?.id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const [statsResponse, bookingsResponse, servicesResponse] = await Promise.all([
          getProviderDashboard(),
          getProviderBookings(),
          getProviderServices(providerProfile.id),
        ]);

        if (!active) {
          return;
        }

        setProviderStats(statsResponse.data || null);
        setProviderBookings(bookingsResponse.data || []);
        setProviderServices(servicesResponse.data || []);

        const nextDrafts = {};
        (bookingsResponse.data || []).forEach((booking) => {
          nextDrafts[booking.id] = booking.status;
        });
        setStatusDrafts(nextDrafts);
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
          toast.error('Failed to load dashboard', requestError.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [isAuthenticated, providerProfile?.id]);

  const submitProviderProfile = async (event) => {
    event.preventDefault();

    if (!providerForm.serviceId) {
      setError('Please select a service.');
      toast.error('Validation failed', 'Please select a service.');
      return;
    }

    if (!providerForm.experience || Number(providerForm.experience) < 0) {
      setError('Please enter valid experience years.');
      toast.error('Validation failed', 'Please enter valid experience years.');
      return;
    }

    if (!providerForm.pricePerHour || Number(providerForm.pricePerHour) <= 0) {
      setError('Please enter a valid hourly price.');
      toast.error('Validation failed', 'Please enter a valid hourly price.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      await registerProvider({
        serviceId: Number(providerForm.serviceId),
        experience: Number(providerForm.experience),
        pricePerHour: Number(providerForm.pricePerHour),
      });
      await refreshProfile();
      setMessage('Provider profile created successfully.');
      toast.success('Provider profile created', 'Your provider dashboard is now active.');
    } catch (requestError) {
      setError(requestError.message);
      toast.error('Provider profile failed', requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const saveBookingStatus = async (bookingId) => {
    const nextStatus = statusDrafts[bookingId];

    if (!nextStatus) {
      setError('Please choose a status before saving.');
      toast.error('Validation failed', 'Please choose a status before saving.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      await updateBookingStatus(bookingId, nextStatus);
      const response = await getProviderBookings();
      setProviderBookings(response.data || []);
      setMessage('Booking status updated.');
      toast.success('Booking updated', 'Booking status saved successfully.');
    } catch (requestError) {
      setError(requestError.message);
      toast.error('Update failed', requestError.message);
    } finally {
      setSaving(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">Dashboard</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-900">Sign in to manage bookings and provider tools.</h1>
          <p className="mt-4 text-sm leading-7 text-slate-600">The dashboard is protected and only shows live data for authenticated users.</p>
          <Link to="/auth" className="mt-6 inline-flex rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-600">
            Go to login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Dashboard</p>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Welcome back, {user?.name || 'User'}.</h1>
        <p className="max-w-2xl text-xs text-slate-600">
          {isProvider
            ? 'This area shows provider metrics, bookings, and service management.'
            : 'This area shows account and provider setup tools when needed.'}
        </p>
      </div>

      {error ? <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">{error}</div> : null}
      {message ? <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-800">{message}</div> : null}

      {!providerProfile ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Become a provider</p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">Create your provider profile.</h2>
            <p className="mt-2 text-xs leading-5 text-slate-600">Choose a service and set your experience and hourly rate.</p>
          </section>

          <section className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm">
            <form onSubmit={submitProviderProfile} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Service</label>
                <select
                  value={providerForm.serviceId}
                  onChange={(event) => setProviderForm({ ...providerForm, serviceId: event.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none transition focus:border-sky-300 focus:bg-white"
                >
                  <option value="">Select service</option>
                  {availableServices.map((service) => (
                    <option key={service.id} value={service.id}>{service.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Experience</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={providerForm.experience}
                    onChange={(event) => setProviderForm({ ...providerForm, experience: event.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none transition focus:border-sky-300 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Price per hour</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={providerForm.pricePerHour}
                    onChange={(event) => setProviderForm({ ...providerForm, pricePerHour: event.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none transition focus:border-sky-300 focus:bg-white"
                  />
                </div>
              </div>
              <button type="submit" disabled={saving} className="w-full rounded-full bg-sky-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-600 disabled:opacity-60">
                {saving ? 'Saving...' : 'Create provider profile'}
              </button>
            </form>
          </section>
        </div>
      ) : (
        <>
          <section className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Today bookings', value: providerStats?.todayBookings ?? 0 },
              { label: 'Total earnings', value: formatCurrency(providerStats?.totalEarnings ?? 0) },
              { label: 'Completed jobs', value: providerStats?.completedJobs ?? 0 },
              { label: 'Rating', value: providerStats?.rating ?? '0.0' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-[1.5rem] border border-slate-200 bg-white p-3 shadow-sm">
                <p className="text-xs text-slate-500">{stat.label}</p>
                <p className="mt-1 text-lg font-bold text-slate-900">{stat.value}</p>
              </div>
            ))}
          </section>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
            <section className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Provider services</p>
              <div className="mt-3 space-y-2">
                {loading ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">Loading...</div>
                ) : providerServices.length ? (
                  providerServices.map((service) => (
                    <div key={service.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-slate-900">{service.name}</p>
                          <p className="mt-0.5 text-xs text-slate-600">{service.description}</p>
                        </div>
                        <span className={service.status === 'active' ? 'rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700' : 'rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600'}>
                          {service.status}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                        <span>Bookings: {service.bookings}</span>
                        <span>{formatCurrency(service.price)} / hr</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-600">No services found.</div>
                )}
              </div>
            </section>

            <section className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600\">Booking controls</p>
              <div className="mt-3 space-y-2">
                {providerBookings.length ? (
                  providerBookings.map((booking) => (
                    <div key={booking.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-slate-900">{booking.customer_name}</p>
                          <p className="mt-0.5 text-xs text-slate-600">{booking.service_name}</p>
                        </div>
                        <span className="rounded-full bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700">{booking.status}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{booking.address}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{formatDateTime(booking.booking_date)} · {formatCurrency(booking.total_price)}</p>
                      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                        <select
                          value={statusDrafts[booking.id] || booking.status}
                          onChange={(event) => setStatusDrafts({ ...statusDrafts, [booking.id]: event.target.value })}
                          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                        >
                          <option value="pending">pending</option>
                          <option value="confirmed">confirmed</option>
                          <option value="in_progress">in_progress</option>
                          <option value="completed">completed</option>
                          <option value="cancelled">cancelled</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => saveBookingStatus(booking.id)}
                          disabled={saving}
                          className="rounded-full bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-600">No bookings found.</div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </main>
  );
}