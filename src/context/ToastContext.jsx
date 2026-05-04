import { createContext, useContext, useMemo, useState } from 'react';

const ToastContext = createContext(null);
let toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = (id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  const pushToast = (toast) => {
    const id = ++toastId;
    const nextToast = {
      id,
      type: toast?.type || 'info',
      title: toast?.title || 'Notice',
      description: toast?.description || '',
    };

    setToasts((current) => [...current, nextToast]);
    window.setTimeout(() => removeToast(id), toast?.duration || 3500);
  };

  const value = useMemo(() => ({
    success: (title, description, options) => pushToast({ type: 'success', title, description, ...options }),
    error: (title, description, options) => pushToast({ type: 'error', title, description, ...options }),
    info: (title, description, options) => pushToast({ type: 'info', title, description, ...options }),
    warning: (title, description, options) => pushToast({ type: 'warning', title, description, ...options }),
    toasts,
    removeToast,
  }), [toasts]);

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used inside ToastProvider');
  }

  return context;
}