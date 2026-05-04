import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getPopularProviders, getProvidersByService, getServices } from '../lib/api';
import { formatCurrency } from '../lib/format';

export default function Providers() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const serviceId = searchParams.get('service') || '';

  useEffect(() => {
    let active = true;

    const loadServices = async () => {
      try {
        const response = await getServices();
        if (active) {
          setServices(response.data || []);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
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

    const loadProviders = async () => {
      try {
        setLoading(true);
        const response = serviceId ? await getProvidersByService(serviceId) : await getPopularProviders();

        if (active) {
          setProviders(response.data || []);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProviders();

    return () => {
      active = false;
    };
  }, [serviceId]);

  const handleFilterChange = (nextServiceId) => {
    if (nextServiceId) {
      setSearchParams({ service: String(nextServiceId) });
    } else {
      setSearchParams({});
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Providers</p>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Find professionals for your service.</h1>
        <p className="max-w-2xl text-xs text-slate-600">Filter by service, review profiles, and book.</p>
      </div>

      {error ? <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">{error}</div> : null}

      <section className="mt-6 rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Filter</p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">Browse or filter by service.</h2>
          </div>
          <div className="w-full lg:max-w-sm">
            <label className="mb-1 block text-xs font-medium text-slate-700">Service</label>
            <select
              value={serviceId}
              onChange={(event) => handleFilterChange(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-sky-300 focus:bg-white"
            >
              <option value="">Popular providers</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="h-4 w-32 rounded-full bg-slate-200" />
                  <div className="mt-2 h-3 w-2/3 rounded-full bg-slate-200" />
                </div>
              ))
            : providers.map((provider) => (
                <article key={provider.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{provider.name}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{provider.service_name}</p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">{provider.rating || '4.5'} ★</span>
                  </div>
                  <p className="mt-2 text-xs leading-4 text-slate-600">{provider.bio || 'Trusted professional available for bookings.'}</p>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-white p-2">
                      <p className="text-slate-500">Experience</p>
                      <p className="mt-0.5 font-semibold text-slate-900">{provider.experience || 0} yrs</p>
                    </div>
                    <div className="rounded-xl bg-white p-2">
                      <p className="text-slate-500">Price</p>
                      <p className="mt-0.5 font-semibold text-slate-900">{formatCurrency(provider.price_per_hour)}</p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-xs text-slate-500">{provider.total_bookings || 0} jobs</p>
                    <Link
                      to={`/bookings?providerId=${provider.id}&serviceId=${provider.service_id}&price=${provider.price_per_hour || 0}`}
                      className="rounded-full bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-600"
                    >
                      Book now
                    </Link>
                  </div>
                </article>
              ))}
        </div>
      </section>
    </main>
  );
}