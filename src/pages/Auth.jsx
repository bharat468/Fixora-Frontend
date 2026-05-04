import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PinInput from '../components/PinInput';

const emptyRegister = { name: '', phone: '', pin: '', role: 'user' };
const emptyLogin = { phone: '', pin: '' };
const emptyReset = { phone: '', newPin: '' };

export default function Auth() {
  const navigate = useNavigate();
  const toast = useToast();
  const { login, register, resetPin, authError, setAuthError, user, isAuthenticated } = useAuth();
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [loginForm, setLoginForm] = useState(emptyLogin);
  const [registerForm, setRegisterForm] = useState(emptyRegister);
  const [resetForm, setResetForm] = useState(emptyReset);

  const normalizePhone = (value) => value.replace(/\D/g, '').slice(0, 10);
  const normalizePin = (value) => value.replace(/\D/g, '').slice(0, 4);
  const weakPins = ['0000', '1111', '2222', '3333', '4444', '5555', '6666', '7777', '8888', '9999', '1234', '4321', '1122', '2211'];

  const isValidPhone = (phone) => /^\d{10}$/.test(phone) && /^[6-9]/.test(phone);
  const isValidPin = (pin) => /^\d{4}$/.test(pin) && !weakPins.includes(pin);
  const isValidName = (name) => name.trim().length >= 2 && name.trim().length <= 50 && /^[a-zA-Z\s]+$/.test(name.trim());

  const validateLogin = () => {
    const phone = normalizePhone(loginForm.phone);
    const pin = normalizePin(loginForm.pin);

    if (!phone || !pin) {
      return 'Phone and PIN are required.';
    }
    if (!isValidPhone(phone)) {
      return 'Enter a valid 10-digit phone number starting with 6, 7, 8, or 9.';
    }
    if (!isValidPin(pin)) {
      return 'Enter a valid 4-digit PIN.';
    }
    return '';
  };

  const validateRegister = () => {
    const phone = normalizePhone(registerForm.phone);
    const pin = normalizePin(registerForm.pin);

    if (!isValidName(registerForm.name)) {
      return 'Name must be 2 to 50 letters and spaces only.';
    }
    if (!isValidPhone(phone)) {
      return 'Enter a valid 10-digit phone number starting with 6, 7, 8, or 9.';
    }
    if (!isValidPin(pin)) {
      return 'Enter a valid, strong 4-digit PIN.';
    }
    return '';
  };

  const validateReset = () => {
    const phone = normalizePhone(resetForm.phone);
    const pin = normalizePin(resetForm.newPin);

    if (!isValidPhone(phone)) {
      return 'Enter a valid 10-digit phone number starting with 6, 7, 8, or 9.';
    }
    if (!isValidPin(pin)) {
      return 'Enter a valid, strong 4-digit new PIN.';
    }
    return '';
  };

  const submitLogin = async (event) => {
    event.preventDefault();
    const validationError = validateLogin();
    if (validationError) {
      setAuthError(validationError);
      toast.error('Login validation failed', validationError);
      return;
    }
    setLoading(true);
    setMessage('');
    setAuthError('');

    try {
      await login(loginForm);
      setMessage('Login successful.');
      toast.success('Login successful', 'You are now signed in.');
      navigate('/dashboard');
    } catch (error) {
      setAuthError(error.message);
      toast.error('Login failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const submitRegister = async (event) => {
    event.preventDefault();
    const validationError = validateRegister();
    if (validationError) {
      setAuthError(validationError);
      toast.error('Registration validation failed', validationError);
      return;
    }
    setLoading(true);
    setMessage('');
    setAuthError('');

    try {
      const response = await register(registerForm);
      setMessage('Registration successful.');
      toast.success('Registration successful', 'Your account has been created.');
      navigate(response.user.role === 'provider' ? '/dashboard' : '/bookings');
    } catch (error) {
      setAuthError(error.message);
      toast.error('Registration failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async (event) => {
    event.preventDefault();
    const validationError = validateReset();
    if (validationError) {
      setAuthError(validationError);
      toast.error('Reset validation failed', validationError);
      return;
    }
    setLoading(true);
    setMessage('');
    setAuthError('');

    try {
      await resetPin(resetForm);
      setMessage('PIN reset successful.');
      toast.success('PIN reset successful', 'Use your new PIN to login.');
      setTab('login');
    } catch (error) {
      setAuthError(error.message);
      toast.error('PIN reset failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-600">Account</p>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900">Login, register, or reset PIN.</h1>
          <p className="mt-3 text-xs leading-6 text-slate-600">
            The backend uses phone number and PIN authentication, so this screen keeps the flow short and mobile friendly.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-1.5">
            {['login', 'register', 'reset'].map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setTab(name)}
                className={[
                  'rounded-xl px-3 py-2 text-xs font-semibold transition',
                  tab === name ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900',
                ].join(' ')}
              >
                {name === 'login' ? 'Login' : name === 'register' ? 'Register' : 'Reset PIN'}
              </button>
            ))}
          </div>

          {(authError || message) && (
            <div className={['mt-4 rounded-xl px-3 py-2 text-xs', authError ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'].join(' ')}>
              {authError || message}
            </div>
          )}

          {isAuthenticated ? (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
              You are signed in as {user?.name || 'a user'}. Open the dashboard or continue booking.
            </div>
          ) : null}
        </section>

        <section className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm">
          {tab === 'login' ? (
            <form onSubmit={submitLogin} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Phone</label>
                <input
                  value={loginForm.phone}
                  onChange={(event) => setLoginForm({ ...loginForm, phone: normalizePhone(event.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-sky-300 focus:bg-white"
                  placeholder="9876543210"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">PIN</label>
                <PinInput value={loginForm.pin} onChange={(val) => setLoginForm({ ...loginForm, pin: normalizePin(val) })} />
              </div>
              <button type="submit" disabled={loading} className="w-full rounded-full bg-sky-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-600 disabled:opacity-60">
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          ) : null}

          {tab === 'register' ? (
            <form onSubmit={submitRegister} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Name</label>
                <input
                  value={registerForm.name}
                  onChange={(event) => setRegisterForm({ ...registerForm, name: event.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-sky-300 focus:bg-white"
                  placeholder="Your full name"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Phone</label>
                <input
                  value={registerForm.phone}
                  onChange={(event) => setRegisterForm({ ...registerForm, phone: normalizePhone(event.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-sky-300 focus:bg-white"
                  placeholder="9876543210"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">PIN</label>
                  <PinInput value={registerForm.pin} onChange={(val) => setRegisterForm({ ...registerForm, pin: normalizePin(val) })} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">Role</label>
                  <select
                    value={registerForm.role}
                    onChange={(event) => setRegisterForm({ ...registerForm, role: event.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-sky-300 focus:bg-white"
                  >
                    <option value="user">User</option>
                    <option value="provider">Provider</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full rounded-full bg-sky-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-600 disabled:opacity-60">
                {loading ? 'Creating account...' : 'Create account'}
              </button>
            </form>
          ) : null}

          {tab === 'reset' ? (
            <form onSubmit={submitReset} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">Phone</label>
                <input
                  value={resetForm.phone}
                  onChange={(event) => setResetForm({ ...resetForm, phone: normalizePhone(event.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-sky-300 focus:bg-white"
                  placeholder="9876543210"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">New PIN</label>
                <PinInput value={resetForm.newPin} onChange={(val) => setResetForm({ ...resetForm, newPin: normalizePin(val) })} />
              </div>
              <button type="submit" disabled={loading} className="w-full rounded-full bg-sky-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-sky-600 disabled:opacity-60">
                {loading ? 'Resetting...' : 'Reset PIN'}
              </button>
            </form>
          ) : null}
        </section>
      </div>
    </main>
  );
}