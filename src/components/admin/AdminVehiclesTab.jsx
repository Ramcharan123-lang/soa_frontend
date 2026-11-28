import React from 'react';
import { Search, Edit3, Trash2 } from 'lucide-react';
import VehicleImage from '../VehicleImage';

export default function AdminVehiclesTab({
  vehicles,
  filteredVehicles,
  vehicleSearch,
  setVehicleSearch,
  statusFilter,
  setStatusFilter,
  categoryFilter,
  setCategoryFilter,
  formatCurrency,
  getBadgeClass,
  openEditRateModal,
  openEditVehicleModal,
  setSelectedVehicleForState,
  setErrorMsg,
  handleRemoveVehicle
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
            placeholder="Search by registration number or vehicle model..."
            value={vehicleSearch}
            onChange={e => setVehicleSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <select className="input-field" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="RESERVED">RESERVED</option>
            <option value="IN_USE">IN_USE</option>
            <option value="IN_MAINTENANCE">IN_MAINTENANCE</option>
            <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
          </select>

          <select className="input-field" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            <option value="ALL">All Categories</option>
            {Array.from(new Set(['SEDAN', 'SUV', 'LUXURY', 'ELECTRIC', 'TRUCK', 'HATCHBACK', 'SPORTS', 'VAN', 'COUPE', ...vehicles.map(v => v.category).filter(Boolean)])).map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: 'rgba(15,23,42,0.8)', borderBottom: '1px solid var(--glass-border)' }}>
              <th style={{ padding: '14px 18px' }}>Vehicle ID & Model</th>
              <th style={{ padding: '14px 18px' }}>Registration Number</th>
              <th style={{ padding: '14px 18px' }}>Category & Fuel</th>
              <th style={{ padding: '14px 18px' }}>Depot Location</th>
              <th style={{ padding: '14px 18px' }}>Daily Rate (₹)</th>
              <th style={{ padding: '14px 18px' }}>Status</th>
              <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredVehicles.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No vehicles found matching the search criteria.
                </td>
              </tr>
            ) : (
              filteredVehicles.map(v => (
                <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '56px', height: '42px', borderRadius: '6px', overflow: 'hidden', flexShrink: 0, border: '1px solid var(--glass-border)' }}>
                        <VehicleImage src={v.imageUrl || v.photoUrl} alt={`${v.make} ${v.model}`} size={20} showLabel={false} />
                      </div>
                      <div>
                        <strong style={{ display: 'block', color: '#ffffff' }}>{v.make} {v.model} ({v.year})</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>ID: {v.id}</span>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 18px', fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                    {v.licensePlate || v.registrationNumber}
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    {v.category} <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>({v.fuelType || v.fuel})</span>
                  </td>
                  <td style={{ padding: '14px 18px', color: 'var(--text-muted)' }}>{v.location}</td>
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontWeight: 700, color: 'var(--accent-emerald)' }}>
                        {formatCurrency(v.dailyRate)}/day
                      </span>
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '2px 8px', fontSize: '0.72rem', width: 'fit-content' }}
                        onClick={() => openEditRateModal(v)}
                      >
                        <Edit3 size={11} style={{ marginRight: '4px' }} /> Edit Rate
                      </button>
                    </div>
                  </td>
                  <td style={{ padding: '14px 18px' }}>
                    <span className={`badge ${getBadgeClass(v.status)}`}>{v.status}</span>
                  </td>
                  <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEditVehicleModal(v)}
                        title="Edit Vehicle & Image"
                      >
                        <Edit3 size={11} style={{ marginRight: '4px' }} /> Edit
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setSelectedVehicleForState(v);
                          setErrorMsg(null);
                        }}
                      >
                        State Machine
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        style={{ padding: '6px 10px' }}
                        onClick={() => handleRemoveVehicle(v.id, `${v.make} ${v.model}`)}
                        title="Delete vehicle"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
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

