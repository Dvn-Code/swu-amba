import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast-item toast-enter ${t.variant === 'maroon' ? 'toast-maroon' : ''}`}>
          <CheckCircle2 size={17} className="toast-icon-pop" style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{t.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="modal-close-btn"
            style={{ background: 'none', border: 'none', color: '#FFFFFF', opacity: 0.75, display: 'inline-flex', padding: 2 }}
          >
            <X size={15} />
          </button>
          <span className="toast-progress" aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}
