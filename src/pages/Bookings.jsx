import { useEffect, useMemo, useState } from 'react';
import DatePicker from 'react-datepicker';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  createBooking,
  getMyBookings,
  getPopularProviders,
  getProviderById,
  getServices,
} from '../lib/api';
import { formatCurrency, formatDateTime } from '../lib/format';

const initialForm = {
  providerId: '',
  serviceId: '',
  bookingDate: null,
  totalPrice: '',
  address: '',
  notes: '',
};

export default function Bookings() {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const validateBookingForm = () => {
    if (!form.providerId) {
      return 'Please choose a provider.';
    }
    if (!form.serviceId) {
      return 'Please choose a service.';
    }
    if (!form.bookingDate || !(form.bookingDate instanceof Date)) {
      return 'Please select booking time.';
    }
    if (!form.totalPrice || Number(form.totalPrice) <= 0) {
      return 'Please enter a valid estimated price.';
    }
    if (!form.address.trim() || form.address.trim().length < 10) {
      return 'Please enter a complete address.';
    }
    if (form.notes && form.notes.trim().length > 500) {
      return 'Notes must be 500 characters or less.';
    }
    return '';
  };

  useEffect(() => {
    let active = true;

    const loadStaticData = async () => {
      try {
        const [servicesResponse, providersResponse] = await Promise.all([
          getServices(),
          getPopularProviders(),
        ]);

        if (active) {
          setServices(servicesResponse.data || []);
          setProviders(providersResponse.data || []);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
          toast.error('Failed to load booking data', requestError.message);
        }
      }
    };

    loadStaticData();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const providerId = searchParams.get('providerId');
    const serviceId = searchParams.get('serviceId');
    const price = searchParams.get('price');

    if (providerId) {
      setForm((current) => ({ ...current, providerId, serviceId: serviceId || current.serviceId, totalPrice: price || current.totalPrice }));

      const loadProvider = async () => {
        try {
          const response = await getProviderById(providerId);
          const provider = response.data;
          setSelectedProvider(provider);
          setForm((current) => ({
            ...current,
            providerId,
            serviceId: String(provider.service_id || serviceId || current.serviceId),
            totalPrice: String(provider.price_per_hour || price || current.totalPrice || ''),
          }));
        } catch (requestError) {
          setError(requestError.message);
          toast.error('Failed to load provider data', requestError.message);
        }
      };

      loadProvider();
    }

    if (serviceId && !providerId) {
      setForm((current) => ({ ...current, serviceId }));
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    const loadBookings = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await getMyBookings();
        if (active) {
          setBookings(response.data || []);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
          toast.error('Failed to load your bookings', requestError.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadBookings();

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const selectedPrice = useMemo(() => {
    if (selectedProvider?.price_per_hour) {
      return selectedProvider.price_per_hour;
    }
    return form.totalPrice;
  }, [selectedProvider, form.totalPrice]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isAuthenticated) {
      setError('Please login first to create a booking.');
      toast.error('Booking blocked', 'Please login first to create a booking.');
      return;
    }

    const validationError = validateBookingForm();
    if (validationError) {
      setError(validationError);
      toast.error('Booking validation failed', validationError);
      return;
    }

    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const payload = {
        ...form,
        bookingDate: form.bookingDate instanceof Date ? form.bookingDate.toISOString() : form.bookingDate,
        totalPrice: Number(form.totalPrice),
      };

      const response = await createBooking(payload);

      setMessage(response.message || 'Booking created successfully.');
      toast.success('Booking created', response.message || 'Booking created successfully.');
      setForm(initialForm);
      setSelectedProvider(null);

      const bookingsResponse = await getMyBookings();
      setBookings(bookingsResponse.data || []);
    } catch (requestError) {
      setError(requestError.message);
      toast.error('Booking failed', requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleProviderPick = async (provider) => {
    setSelectedProvider(provider);
    setForm({
      ...initialForm,
      providerId: String(provider.id),
      serviceId: String(provider.service_id || ''),
      totalPrice: String(provider.price_per_hour || ''),
    });
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Bookings</p>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Create and manage service requests.</h1>
        <p className="max-w-2xl text-xs text-slate-600">This page talks to the live booking endpoints, so you can test the whole flow end to end.</p>
      </div>

      {error ? <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">{error}</div> : null}
      {message ? <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-800">{message}</div> : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1.05fr]">
        <section className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Create booking</p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">Select provider and schedule time.</h2>
            </div>
            <Link to="/auth" className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
              Account
            </Link>
          </div>

          {!isAuthenticated ? (
            <div className="mt-4 rounded-2xl border border-sky-100 bg-sky-50 p-3 text-xs text-sky-800">
              Login first to submit a booking request.
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Provider</label>
                <select
                  value={form.providerId}
                  onChange={(event) => {
                    const provider = providers.find((entry) => String(entry.id) === event.target.value);
                    if (provider) {
                      handleProviderPick(provider);
                    } else {
                      setForm((current) => ({ ...current, providerId: event.target.value }));
                    }
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none transition focus:border-sky-300 focus:bg-white"
                >
                  <option value="">Choose provider</option>
                  {providers.map((provider) => (
                    <option key={provider.id} value={provider.id}>
                      {provider.name} · {provider.service_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Service</label>
                <select
                  value={form.serviceId}
                  onChange={(event) => setForm({ ...form, serviceId: event.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none transition focus:border-sky-300 focus:bg-white"
                >
                  <option value="">Choose service</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Booking time</label>
                <DatePicker
                  selected={form.bookingDate}
                  onChange={(date) => setForm({ ...form, bookingDate: date })}
                  showTimeSelect
                  timeIntervals={15}
                  timeCaption="Time"
                  dateFormat="dd-MM-yyyy HH:mm"
                  minDate={new Date()}
                  placeholderText="Select date and time"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none transition focus:border-sky-300 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Estimated price</label>
                <input
                  type="number"
                  min="0"
                  value={form.totalPrice}
                  onChange={(event) => setForm({ ...form, totalPrice: event.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none transition focus:border-sky-300 focus:bg-white"
                  placeholder="399"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700\">Address</label>
              <textarea
                rows="3"
                maxLength="250"
                value={form.address}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none transition focus:border-sky-300 focus:bg-white"
                placeholder="House number, street, landmark"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700\">Notes</label>
              <textarea
                rows="2"
                maxLength="500"
                value={form.notes}
                onChange={(event) => setForm({ ...form, notes: event.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none transition focus:border-sky-300 focus:bg-white"
                placeholder="Share access details or extra instructions"
              />
            </div>

            <button type="submit" disabled={submitting} className="w-full rounded-full bg-sky-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-600 disabled:opacity-60\">
              {submitting ? 'Creating booking...' : 'Create booking'}
            </button>
          </form>
        </section>

        <section className="space-y-3">
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-3 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Selected provider</p>
            <div className="mt-2">
              {selectedProvider ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-sm font-semibold text-slate-900">{selectedProvider.name}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{selectedProvider.service_name}</p>
                  <p className="mt-2 text-xs text-slate-600">{selectedProvider.experience || 0} years experience</p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-900">{formatCurrency(selectedProvider.price_per_hour)} / hr</p>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-600">
                  Pick a provider from the form or list below.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-3 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Quick list</p>
            <div className="mt-2 space-y-2">
              {providers.slice(0, 4).map((provider) => (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => handleProviderPick(provider)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs transition hover:border-sky-200 hover:bg-sky-50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{provider.name}</p>
                      <p className="text-xs text-slate-600">{provider.service_name}</p>
                    </div>
                    <span className="text-xs font-semibold text-slate-900">{formatCurrency(provider.price_per_hour)}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Your bookings</p>
              <span className="text-xs text-slate-500">{bookings.length}</span>
            </div>

            <div className="mt-2 space-y-2 max-h-[50vh] overflow-auto">
              {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">Loading...</div>
              ) : bookings.length ? (
                bookings.map((booking) => (
                  <article key={booking.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{booking.service_name}</p>
                        <p className="text-xs text-slate-600">{booking.provider_name}</p>
                      </div>
                      <span className="rounded-full bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700">{booking.status}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{booking.address}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{formatDateTime(booking.booking_date)}</span>
                      <span>{formatCurrency(booking.total_price)}</span>
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3 text-xs text-slate-600">
                  No bookings yet.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}