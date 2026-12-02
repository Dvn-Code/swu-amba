import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ConfirmModal() {
  const { confirmDialog, resolveConfirm } = useApp();

  useEffect(() => {
    if (!confirmDialog) return;
    const onKey = (e) => {
      if (e.key === 'Escape') resolveConfirm(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmDialog, resolveConfirm]);

  if (!confirmDialog) return null;

  const isDanger = confirmDialog.tone === 'danger';

  return (
    <div
      className="modal-backdrop"
      style={{ zIndex: 450 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) resolveConfirm(false);
      }}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="modal-box modal-enter" style={{ maxWidth: 440 }}>
        <div className="modal-ribbon" />
        <div className="modal-head" style={{ alignItems: 'center' }}>
          <div className="flex-gap" style={{ gap: 12 }}>
            <div
              className="stat-card-icon"
              style={{
                width: 40,
                height: 40,
                background: isDanger ? 'var(--maroon-800)' : 'var(--maroon-50)',
                color: isDanger ? '#FFFFFF' : 'var(--maroon-800)',
                borderColor: isDanger ? 'var(--maroon-800)' : 'var(--maroon-200)',
              }}
            >
              {isDanger ? <AlertTriangle size={19} /> : <CheckCircle2 size={19} />}
            </div>
            <div>
              <h3 id="confirm-dialog-title" style={{ fontSize: '1.08rem' }}>
                {confirmDialog.title || 'Are you sure?'}
              </h3>
              <p className="card-subtitle">Please confirm before proceeding</p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm modal-close-btn"
            onClick={() => resolveConfirm(false)}
            aria-label="Cancel"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ fontSize: '0.9rem', color: 'var(--ink-700)' }}>
          {confirmDialog.message}
        </div>

        <div className="modal-foot">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => resolveConfirm(false)}
          >
            {confirmDialog.cancelLabel || 'Cancel'}
          </button>
          <button
            type="button"
            className={`btn ${isDanger ? 'btn-dark' : 'btn-primary'}`}
            onClick={() => resolveConfirm(true)}
          >
            {confirmDialog.confirmLabel || 'Yes, Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}
