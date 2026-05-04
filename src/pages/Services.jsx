import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getProvidersByService, getServiceById, getServices } from '../lib/api';
import { formatCurrency } from '../lib/format';

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [providerLoading, setProviderLoading] = useState(false);
  const [error, setError] = useState('');

  const initialServiceId = searchParams.get('service') || '';

  useEffect(() => {
    let active = true;

    const loadServices = async () => {
      try {
        setLoading(true);
        const response = await getServices();
        if (!active) {
          return;
        }

        const nextServices = response.data || [];
        setServices(nextServices);

        const fallbackServiceId = initialServiceId || nextServices[0]?.id || '';
        if (fallbackServiceId) {
          setSearchParams({ service: String(fallbackServiceId) }, { replace: true });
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

    loadServices();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadSelected = async () => {
      if (!initialServiceId) {
        return;
      }

      try {
        setProviderLoading(true);
        const [serviceResponse, providersResponse] = await Promise.all([
          getServiceById(initialServiceId),
          getProvidersByService(initialServiceId),
        ]);

        if (!active) {
          return;
        }

        setSelectedService(serviceResponse.data);
        setProviders(providersResponse.data || []);
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
        }
      } finally {
        if (active) {
          setProviderLoading(false);
        }
      }
    };

    loadSelected();

    return () => {
      active = false;
    };
  }, [initialServiceId]);

  const selectedSummary = useMemo(() => {
    const matched = services.find((service) => String(service.id) === initialServiceId);
    return selectedService || matched || services[0] || null;
  }, [services, selectedService, initialServiceId]);

  const handleServiceSelect = async (serviceId) => {
    setSearchParams({ service: String(serviceId) });
    setSelectedService(services.find((service) => String(service.id) === String(serviceId)) || null);
    setProviderLoading(true);

    try {
      const providersResponse = await getProvidersByService(serviceId);
      setProviders(providersResponse.data || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setProviderLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Services</p>
        <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Choose a service and compare providers.</h1>
        <p className="max-w-2xl text-xs text-slate-600">
          Browse all services and live provider matches.
        </p>
      </div>

      {error ? <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">{error}</div> : null}

      <div className="mt-6 grid gap-2 lg:grid-cols-[0.95fr_1.05fr] items-start">
        <section className="self-start flex flex-col rounded-[1.5rem] border border-slate-200 bg-white p-2 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">All services</h2>
            <Link to="/bookings" className="text-xs font-medium text-sky-600 hover:text-sky-700">
              Go to bookings
            </Link>
          </div>

          <div className="mt-3 overflow-auto">
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-2">
                    <div className="h-3 w-28 rounded-full bg-slate-200" />
                    <div className="mt-2 h-3 w-full rounded-full bg-slate-200" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {services.map((service) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => handleServiceSelect(service.id)}
                    className={[
                      'w-full rounded-xl border p-2 text-left text-xs transition',
                      String(service.id) === initialServiceId
                        ? 'border-sky-300 bg-sky-50'
                        : 'border-slate-200 bg-slate-50 hover:border-sky-200 hover:bg-sky-50/70',
                    ].join(' ')}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">{service.name}</p>
                        <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{service.description}</p>
                      </div>
                      <div className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 shadow-sm">
                        {formatCurrency(service.base_price)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="self-start flex flex-col rounded-[1.5rem] border border-slate-200 bg-white p-2 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Selected</p>
              <h2 className="mt-1 text-lg font-bold text-slate-900">{selectedSummary?.name || 'Pick a service'}</h2>
            </div>
            <Link
              to={selectedSummary ? `/providers?service=${selectedSummary.id}` : '/providers'}
              className="rounded-full bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-600"
            >
              View all
            </Link>
          </div>

          <p className="mt-2 text-xs leading-4 text-slate-600">
            {selectedSummary?.description || 'Select a service to view providers.'}
          </p>

          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2">
              <p className="text-xs text-slate-500">Base price</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">{formatCurrency(selectedSummary?.base_price)}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2">
              <p className="text-xs text-slate-500">Providers</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">{providers.length}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2">
              <p className="text-xs text-slate-500">Status</p>
              <p className="mt-0.5 text-sm font-semibold text-emerald-600">{providerLoading ? 'Loading' : 'Ready'}</p>
            </div>
          </div>

          <div className="mt-3 flex-1">
            <div className="space-y-2 h-full">
              <div className="h-full overflow-auto max-h-[50vh]">
                {providerLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="rounded-xl border border-slate-200 bg-slate-50 p-2">
                        <div className="h-3 w-28 rounded-full bg-slate-200" />
                        <div className="mt-1 h-3 w-2/3 rounded-full bg-slate-200" />
                      </div>
                    ))}
                  </div>
                ) : providers.length ? (
                  providers.map((provider) => (
                    <article key={provider.id} className="rounded-xl border border-slate-200 bg-slate-50 p-2">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-xs font-semibold text-slate-900">{provider.name}</p>
                          <p className="mt-0.5 text-xs text-slate-600">{provider.service_name}</p>
                        </div>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                          {provider.rating || '4.5'} ★
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {provider.experience || 0} yrs · {provider.total_bookings || 0} jobs
                      </p>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-900">{formatCurrency(provider.price_per_hour)} / hr</p>
                        <Link
                          to={`/bookings?providerId=${provider.id}&serviceId=${selectedSummary?.id || provider.service_id}&price=${provider.price_per_hour || selectedSummary?.base_price || 0}`}
                          className="rounded-full bg-sky-500 px-3 py-1 text-xs font-semibold text-white transition hover:bg-sky-600"
                        >
                          Book
                        </Link>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2 text-xs text-slate-600">
                    No providers found.
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}