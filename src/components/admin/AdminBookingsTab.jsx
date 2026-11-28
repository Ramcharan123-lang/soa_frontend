import React from 'react';
import { Search, Calendar, Eye } from 'lucide-react';
import VehicleImage from '../VehicleImage';

export default function AdminBookingsTab({
  vehicles,
  realCustomerBookings,
  filteredBookings,
  bookingSearch,
  setBookingSearch,
  bookingStatusFilter,
  setBookingStatusFilter,
  upcomingBookingsCount,
  activeBookingsCount,
  completedBookingsCount,
  cancelledBookingsCount,
  getBadgeClass,
  formatCurrency,
  setSelectedBookingForDetailsModal,
  handleCancelBooking
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, position: 'relative', minWidth: '240px' }}>
          <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="input-field"
            style={{ paddingLeft: '36px' }}
            placeholder="Search by customer name, customer ID, booking ID, email, or vehicle model..."
            value={bookingSearch}
            onChange={e => setBookingSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <select className="input-field" value={bookingStatusFilter} onChange={e => setBookingStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses ({realCustomerBookings.length})</option>
            <option value="CONFIRMED">CONFIRMED ({upcomingBookingsCount})</option>
            <option value="ACTIVE">ACTIVE ({activeBookingsCount})</option>
            <option value="COMPLETED">COMPLETED ({completedBookingsCount})</option>
            <option value="CANCELLED">CANCELLED ({cancelledBookingsCount})</option>
          </select>
        </div>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: 'rgba(15,23,42,0.8)', borderBottom: '1px solid var(--glass-border)' }}>
              <th style={{ padding: '14px 18px' }}>Booking ID</th>
              <th style={{ padding: '14px 18px' }}>Customer Details</th>
              <th style={{ padding: '14px 18px' }}>Vehicle Details</th>
              <th style={{ padding: '14px 18px' }}>Start & End Date</th>
              <th style={{ padding: '14px 18px' }}>Status</th>
              <th style={{ padding: '14px 18px', textAlign: 'right' }}>Total Amount</th>
              <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '50px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Calendar size={42} color="var(--accent-cyan)" style={{ margin: '0 auto 12px auto', opacity: 0.7, display: 'block' }} />
                  <h4 style={{ fontSize: '1.15rem', color: '#ffffff', marginBottom: '6px', fontWeight: 700 }}>No Bookings Yet</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', maxWidth: '440px', margin: '0 auto' }}>
                    No bookings yet. Bookings will appear here when customers reserve vehicles.
                  </p>
                </td>
              </tr>
            ) : (
              filteredBookings.map(b => {
                const custObj = b.customer || b.customerDetails || {};
                const custName = custObj.name || b.customerName || b.userName || 'Verified Customer';
                const custEmail = custObj.email || b.customerEmail || b.userEmail || '—';
                const custPhone = custObj.phone || b.customerPhone || b.userPhone || '—';

                const matchingVeh = vehicles.find(v => v.id === b.vehicleId);
                const regNumber = matchingVeh?.licensePlate || b.licensePlate || b.regNumber || '—';
                const vehModel = matchingVeh ? `${matchingVeh.make} ${matchingVeh.model}` : (b.vehModel || b.vehicleInfo || 'Vehicle');

                return (
                  <tr key={b.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '14px 18px', fontFamily: 'monospace', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                      {b.id}
                    </td>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <strong style={{ color: '#ffffff' }}>{custName}</strong>
                        <span style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', fontFamily: 'monospace' }}>
                          Customer ID: {b.userId}
                        </span>
                        {custEmail && <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>✉ {custEmail}</span>}
                        {custPhone && <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>📞 {custPhone}</span>}
                      </div>
                    </td>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '48px', height: '36px', borderRadius: '6px', overflow: 'hidden', flexShrink: 0, border: '1px solid var(--glass-border)' }}>
                          <VehicleImage src={matchingVeh?.imageUrl || matchingVeh?.photoUrl || b.vehicleImageUrl || b.vehicle?.imageUrl} alt={vehModel} size={18} showLabel={false} />
                        </div>
                        <div>
                          <strong style={{ color: '#ffffff', display: 'block' }}>{vehModel}</strong>
                          <span style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', fontFamily: 'monospace' }}>
                            Reg Plate: {regNumber}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 18px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {b.startDate ? `${new Date(b.startDate).toLocaleDateString()} ➔ ${new Date(b.endDate).toLocaleDateString()}` : '—'}
                    </td>
                    <td style={{ padding: '14px 18px' }}>
                      <span className={`badge ${getBadgeClass(b.status)}`}>{b.status}</span>
                    </td>
                    <td style={{ padding: '14px 18px', textAlign: 'right', fontWeight: 800, color: 'var(--accent-emerald)' }}>
                      {formatCurrency(b.totalAmount || b.amount)}
                    </td>
                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '5px 10px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                          onClick={() => setSelectedBookingForDetailsModal({
                            ...b,
                            customerName: custName,
                            customerEmail: custEmail,
                            customerPhone: custPhone,
                            customerLicense: custObj.licenseNumber || b.customerLicense || b.driverLicenseNumber || '—',
                            customerAddress: custObj.address || b.customerAddress || b.address || '—',
                            regNumber,
                            vehModel
                          })}
                        >
                          <Eye size={13} /> View Details
                        </button>

                        {(b.status === 'CONFIRMED' || b.status === 'ACTIVE') && (
                          <button
                            className="btn btn-danger btn-sm"
                            style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                            onClick={() => handleCancelBooking(b.id)}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

