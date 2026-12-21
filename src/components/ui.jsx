import React from 'react';
import { X } from 'lucide-react';
import { initials } from '../utils/helpers';

export const Card = ({ title, sub, actions, children, className = '' }) => (
  <div className={`card ${className}`}>
    {(title || actions) && (
      <div className="card-header">
        <div>
          {title && <div className="card-title">{title}</div>}
          {sub && <div className="card-sub">{sub}</div>}
        </div>
        {actions && <div className="row">{actions}</div>}
      </div>
    )}
    {children}
  </div>
);

export const ProgressBar = ({ value }) => (
  <div className="progress"><div className="progress-bar" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>
);

export const Badge = ({ cls, children }) => <span className={`badge ${cls || 'b-cream'}`}>{children}</span>;

export const Avatar = ({ name, size }) => (
  <span className={`avatar ${size || ''}`}>{initials(name || '?')}</span>
);

export const Modal = ({ title, onClose, children, footer, large }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className={`modal ${large ? 'modal-lg' : ''}`} onClick={(e) => e.stopPropagation()}>
      <div className="modal-header">
        <h3>{title}</h3>
        <button className="icon-btn" onClick={onClose} aria-label="Tutup"><X size={18} /></button>
      </div>
      <div className="modal-body">{children}</div>
      {footer && <div className="modal-footer">{footer}</div>}
    </div>
  </div>
);

export const EmptyState = ({ icon, text }) => (
  <div className="empty">{icon}<div>{text}</div></div>
);

export const Field = ({ label, children }) => (
  <div className="field">
    <label className="label">{label}</label>
    {children}
  </div>
);
