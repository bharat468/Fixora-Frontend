import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const client = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('fixora-token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

const normalizeError = (error) => {
  let message = error?.response?.data?.message || error?.message || 'Request failed';
  
  // Handle connection refused errors
  if (error?.code === 'ERR_NETWORK' || error?.message?.includes('ERR_CONNECTION_REFUSED')) {
    message = `Backend API unavailable. Ensure the server is running on port 5000.`;
  }
  
  const normalized = new Error(message);
  normalized.status = error?.response?.status;
  normalized.payload = error?.response?.data;
  return normalized;
};

const request = async (method, url, data) => {
  try {
    const response = await client.request({ method, url, data });
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
};

export const getHealth = () => request('get', '/health');

export const getServices = () => request('get', '/services');
export const getServiceById = (id) => request('get', `/services/${id}`);

export const getPopularProviders = () => request('get', '/providers/popular');
export const getProvidersByService = (serviceId) => request('get', `/providers/service/${serviceId}`);
export const getProviderById = (id) => request('get', `/providers/${id}`);
export const getProviderDashboard = () => request('get', '/providers/dashboard');
export const getProviderServices = (providerId) => request('get', `/providers/${providerId}/services`);

export const registerUser = (payload) => request('post', '/auth/register', payload);
export const loginUser = (payload) => request('post', '/auth/login', payload);
export const resetPin = (payload) => request('post', '/auth/reset-pin', payload);
export const getProfile = () => request('get', '/auth/profile');

export const registerProvider = (payload) => request('post', '/providers/register', payload);

export const createBooking = (payload) => request('post', '/bookings', payload);
export const getMyBookings = () => request('get', '/bookings/my-bookings');
export const getProviderBookings = () => request('get', '/bookings/provider-bookings');
export const getBookingById = (id) => request('get', `/bookings/${id}`);
export const updateBookingStatus = (id, status) => request('patch', `/bookings/${id}/status`, { status });

export default client;