import { createContext, useCallback, useContext, useRef, useState } from 'react';

// Reemplaza window.Toast(msg) de script.js/auth.js.
const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toast, setToast] = useState({ msg: '', on: false });
  const timer = useRef(null);

  const showToast = useCallback((msg) => {
    clearTimeout(timer.current);
    setToast({ msg, on: true });
    timer.current = setTimeout(() => setToast((t) => ({ ...t, on: false })), 3500);
  }, []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className={`toast-gamer${toast.on ? ' on' : ''}`} role="status">
        {toast.msg}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
