import { useToast } from '../context/ToastContext';

const toneClasses = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  error: 'border-rose-200 bg-rose-50 text-rose-900',
  info: 'border-sky-200 bg-sky-50 text-sky-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
};

const toneDot = {
  success: 'bg-emerald-500',
  error: 'bg-rose-500',
  info: 'bg-sky-500',
  warning: 'bg-amber-500',
};

export default function Toaster() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="pointer-events-none fixed left-0 right-0 bottom-4 z-[100] flex justify-center px-4">
      <div className="flex w-full max-w-[42rem] flex-col gap-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={[
              'pointer-events-auto rounded-3xl border px-4 py-4 shadow-[0_20px_50px_rgba(15,23,42,0.12)] backdrop-blur-xl transition',
              toneClasses[toast.type] || toneClasses.info,
            ].join(' ')}
          >
            <div className="flex items-start gap-3">
              <span className={['mt-1 h-3 w-3 shrink-0 rounded-full', toneDot[toast.type] || toneDot.info].join(' ')} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{toast.title}</p>
                {toast.description ? <p className="mt-1 text-sm leading-6 opacity-90">{toast.description}</p> : null}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="rounded-full px-2 py-1 text-xs font-semibold opacity-70 transition hover:opacity-100"
                aria-label="Dismiss toast"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}