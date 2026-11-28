import React from 'react';
import { UserPlus, X } from 'lucide-react';

export default function AdminCustomerModal({
  show,
  onClose,
  custModalError,
  handleCreateCustomer,
  newCustName,
  setNewCustName,
  newCustEmail,
  setNewCustEmail,
  newCustPhone,
  setNewCustPhone,
  newCustPassword,
  setNewCustPassword,
  custModalLoading
}) {
  if (!show) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{ padding: '30px', maxWidth: '480px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={20} color="var(--accent-cyan)" /> Create Customer Account
          </h3>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '18px' }}>
          Create a new customer account directly from the fleet management console.
        </p>

        {custModalError && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)', borderRadius: '8px', padding: '10px 14px', marginBottom: '14px', color: '#fca5a5', fontSize: '0.85rem' }}>
            ⚠ {custModalError}
          </div>
        )}

        <form onSubmit={handleCreateCustomer}>
          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Full Name *</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Ramesh Kumar"
              value={newCustName}
              onChange={e => setNewCustName(e.target.value)}
              required
            />
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Email Address (@gmail.com or @outlook.com) *</label>
            <input
              type="email"
              className="input-field"
              placeholder="e.g. customer@gmail.com"
              value={newCustEmail}
              onChange={e => setNewCustEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Phone Number (10 digits) *</label>
            <input
              type="tel"
              className="input-field"
              placeholder="e.g. 9876543210"
              value={newCustPhone}
              onChange={e => setNewCustPhone(e.target.value)}
              required
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Password (minimum 6 characters) *</label>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={newCustPassword}
              onChange={e => setNewCustPassword(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={custModalLoading}>
              {custModalLoading ? 'Creating...' : 'Create Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

