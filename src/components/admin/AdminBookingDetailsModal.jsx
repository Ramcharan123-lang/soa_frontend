import React from 'react';
import { X } from 'lucide-react';

export default function AdminBookingDetailsModal({
  booking,
  onClose,
  getBadgeClass,
  formatCurrency
}) {
  if (!booking) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{ padding: '28px', maxWidth: '580px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff' }}>Booking & Customer Details</h3>
            <span style={{ fontSize: '0.82rem', color: 'var(--accent-cyan)', fontFamily: 'monospace' }}>
              Booking ID: {booking.id}
            </span>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ background: 'rgba(15,23,42,0.8)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)' }}>
            <h4 style={{ fontSize: '0.85rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', fontWeight: 800 }}>
              👤 Customer Information
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.88rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Customer Name</span>
                <strong style={{ color: '#ffffff' }}>{booking.customerName}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Customer ID</span>
                <strong style={{ fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>{booking.userId}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Email Address</span>
                <strong style={{ color: '#ffffff' }}>✉ {booking.customerEmail}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Phone Number</span>
                <strong style={{ color: '#ffffff' }}>📞 {booking.customerPhone}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Driver License Number</span>
                <strong style={{ fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>🪪 {booking.customerLicense}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Registered Address</span>
                <strong style={{ color: '#ffffff' }}>🏠 {booking.customerAddress}</strong>
              </div>
            </div>
          </div>

          <div style={{ background: 'rgba(15,23,42,0.8)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)' }}>
            <h4 style={{ fontSize: '0.85rem', color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', fontWeight: 800 }}>
              🚗 Vehicle & Reservation Details
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.88rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Vehicle Model</span>
                <strong style={{ color: '#ffffff' }}>{booking.vehModel}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Registration Number</span>
                <strong style={{ fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>{booking.regNumber}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Start Date</span>
                <strong style={{ color: '#ffffff' }}>{booking.startDate ? new Date(booking.startDate).toLocaleDateString() : '—'}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>End Date</span>
                <strong style={{ color: '#ffffff' }}>{booking.endDate ? new Date(booking.endDate).toLocaleDateString() : '—'}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Booking Status</span>
                <span className={`badge ${getBadgeClass(booking.status)}`}>{booking.status}</span>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Total Tariff (18% GST)</span>
                <strong style={{ color: 'var(--accent-emerald)', fontSize: '1rem' }}>
                  {formatCurrency(booking.totalAmount || booking.amount)}
                </strong>
              </div>
            </div>
          </div>

          <button className="btn btn-primary" style={{ width: '100%' }} onClick={onClose}>
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}

