import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-600">404</p>
      <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900">Page not found.</h1>
      <p className="mt-4 text-slate-600">The page you tried to open does not exist in the current route set.</p>
      <Link to="/" className="mt-8 rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-600">
        Back to home
      </Link>
    </main>
  );
}