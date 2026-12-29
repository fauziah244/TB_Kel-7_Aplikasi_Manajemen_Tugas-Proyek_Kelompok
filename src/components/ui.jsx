import React, { useEffect } from 'react';
import { X, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { initials } from '../utils/helpers';

export const Card = ({ title, sub, actions, children, className = '' }) => (
  <div className={`card ${className}`}>
    {(title || actions) && (
      <div className="card-header">
        <div>
          {title && <div className="card-title">{title}</div>}
          {sub && <div className="card-sub">{sub}</div>}
        </div>
        {actions && <div className="row card-actions">{actions}</div>}
      </div>
    )}
    {children}
  </div>
);

export const ProgressBar = ({ value, label }) => {
  const safe = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safe}
      aria-label={label || 'Progres'}
    >
      <div className="progress-bar" style={{ width: `${safe}%` }} />
    </div>
  );
};

export const Badge = ({ cls, children }) => (
  <span className={`badge ${cls || 'b-cream'}`}>{children}</span>
);

export const Avatar = ({ name, size }) => (
  <span className={`avatar ${size || ''}`} aria-hidden="true">
    {initials(name || '?')}
  </span>
);

export const Modal = ({ title, onClose, children, footer, large, small }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      <div
        className={`modal ${large ? 'modal-lg' : ''} ${small ? 'modal-sm' : ''}`}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-header">
          <h3>{title}</h3>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            onClick={onClose}
            aria-label="Tutup dialog"
          >
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
};

export const EmptyState = ({ icon, title, text, action, compact }) => (
  <div className={`empty ${compact ? 'empty-compact' : ''}`}>
    {icon && <div className="empty-icon">{icon}</div>}
    {title && <div className="empty-title">{title}</div>}
    {text && <p className="empty-text">{text}</p>}
    {action && <div className="empty-action">{action}</div>}
  </div>
);

export const Field = ({ label, hint, error, required, children }) => (
  <div className="field">
    <label className="field-label">
      <span className="label">
        {label}
        {required && (
          <span className="required" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </span>
      {children}
    </label>
    {hint && !error && <div className="hint">{hint}</div>}
    {error && <div className="field-error">{error}</div>}
  </div>
);

export const Alert = ({ tone = 'info', children }) => {
  const Icon =
    tone === 'error'
      ? AlertCircle
      : tone === 'success'
        ? CheckCircle2
        : Info;
  return (
    <div className={`alert alert-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon size={17} />
      <div>{children}</div>
    </div>
  );
};
