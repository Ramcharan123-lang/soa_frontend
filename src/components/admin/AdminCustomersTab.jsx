import React from 'react';
import { Search, Users, UserPlus, Trash2 } from 'lucide-react';

export default function AdminCustomersTab({
  filteredCustomers,
  customerSearch,
  setCustomerSearch,
  setCustModalError,
  setShowAddCustomerModal,
  handleDeleteCustomer
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', gap: '14px', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="input-field"
            style={{ paddingLeft: '36px' }}
            placeholder="Search by customer name, customer ID, email, or phone number..."
            value={customerSearch}
            onChange={e => setCustomerSearch(e.target.value)}
          />
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { setCustModalError(null); setShowAddCustomerModal(true); }}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', fontWeight: 600, fontSize: '0.88rem' }}
        >
          <UserPlus size={16} /> Create Customer Account
        </button>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: 'rgba(15,23,42,0.8)', borderBottom: '1px solid var(--glass-border)' }}>
              <th style={{ padding: '14px 18px' }}>Customer Name</th>
              <th style={{ padding: '14px 18px' }}>Email Address</th>
              <th style={{ padding: '14px 18px' }}>Phone Number</th>
              <th style={{ padding: '14px 18px' }}>Registration Date</th>
              <th style={{ padding: '14px 18px' }}>Account Status</th>
              <th style={{ padding: '14px 18px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '50px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Users size={42} color="var(--accent-cyan)" style={{ margin: '0 auto 12px auto', opacity: 0.7, display: 'block' }} />
                  <h4 style={{ fontSize: '1.15rem', color: '#ffffff', marginBottom: '6px', fontWeight: 700 }}>No customers registered yet</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', maxWidth: '440px', margin: '0 auto' }}>
                    No customers registered yet. Registered customer accounts will appear here automatically.
                  </p>
                </td>
              </tr>
            ) : (
              filteredCustomers.map(c => (
                <tr key={c.id || c.userId} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '14px 18px', fontWeight: 600, color: '#ffffff' }}>
                    {c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'Verified Customer'}
                  </td>
                  <td style={{ padding: '14px 18px', color: 'var(--text-muted)' }}>
                    ✉ {c.email}
                  </td>
                  <td style={{ padding: '14px 18px', color: 'var(--text-muted)' }}>
                    📞 {c.phone || c.phoneNumber || '—'}
                  </td>
                  <td style={{ padding: '14px 18px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    📅 {c.registrationDate || c.createdAt ? new Date(c.registrationDate || c.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span className="badge badge-available">
                      ✓ {c.accountStatus || 'ACTIVE'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                    <button
                      className="btn btn-danger btn-sm"
                      style={{ padding: '6px 12px', display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}
                      onClick={() => handleDeleteCustomer(c.id || c.userId, c.name || c.email)}
                      title="Delete customer account"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

