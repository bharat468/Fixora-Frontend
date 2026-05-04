export default function Loader({ size = 8, label = 'Loading' }) {
  const s = `${size} h-${size}`;
  return (
    <div className="flex items-center justify-center py-12">
      <svg className="h-10 w-10 animate-spin text-sky-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}
