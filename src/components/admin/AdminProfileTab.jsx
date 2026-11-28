import React from 'react';
import { User, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function AdminProfileTab({
  profileStatusMsg,
  profileErrorMsg,
  profileLoading,
  profileName,
  setProfileName,
  profileEmail,
  profilePhone,
  setProfilePhone,
  profileBusinessName,
  setProfileBusinessName,
  profileGstin,
  setProfileGstin,
  profileSaving,
  handleUpdateOwnerProfile,
  passwordStatusMsg,
  passwordErrorMsg,
  profileCurrentPassword,
  setProfileCurrentPassword,
  profileNewPassword,
  setProfileNewPassword,
  profileConfirmPassword,
  setProfileConfirmPassword,
  passwordSaving,
  handleChangeOwnerPassword
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '850px' }}>
      <div className="glass-panel" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.15)', padding: '10px', borderRadius: '12px' }}>
            <User size={26} color="#f59e0b" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>My Profile</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>
              Loaded from <code>GET /api/owner/profile</code>. View and edit your fleet business credentials.
            </p>
          </div>
        </div>

        {profileStatusMsg && (
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#34d399', padding: '12px 18px', borderRadius: 'var(--radius-md)', marginBottom: '20px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle size={18} /> {profileStatusMsg}
          </div>
        )}

        {profileErrorMsg && (
          <div style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.4)', color: '#fb7185', padding: '12px 18px', borderRadius: 'var(--radius-md)', marginBottom: '20px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={18} /> {profileErrorMsg}
          </div>
        )}

        {profileLoading ? (
          <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading profile from server...
          </div>
        ) : (
          <form onSubmit={handleUpdateOwnerProfile}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Name <span style={{ color: '#fb7185' }}>*</span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={profileName}
                  onChange={e => setProfileName(e.target.value)}
                  required
                  placeholder="Owner"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Email <span style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)' }}>(Read-Only)</span>
                </label>
                <input
                  type="email"
                  className="input-field"
                  value={profileEmail}
                  readOnly
                  disabled
                  style={{ background: 'rgba(15,23,42,0.9)', cursor: 'not-allowed', color: 'var(--text-muted)' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                Phone
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="10-digit phone number (e.g. 9876543210)"
                value={profilePhone}
                onChange={e => setProfilePhone(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px', marginBottom: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Business / Company Name
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Connor Fleet Management"
                  value={profileBusinessName}
                  onChange={e => setProfileBusinessName(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  GSTIN <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>(Optional, 15 chars)</span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. 27AAAAA0000A1Z5"
                  value={profileGstin}
                  onChange={e => setProfileGstin(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" id="update-owner-profile-btn" className="btn btn-primary" disabled={profileSaving} style={{ padding: '12px 24px' }}>
                {profileSaving ? 'Updating Profile...' : 'Update Profile'}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="glass-panel" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '14px' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.15)', padding: '8px', borderRadius: '10px' }}>
            <ShieldCheck size={22} color="#818cf8" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff' }}>Change Password</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              Update your account password (minimum 6 characters).
            </p>
          </div>
        </div>

        {passwordStatusMsg && (
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#34d399', padding: '12px 18px', borderRadius: 'var(--radius-md)', marginBottom: '18px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle size={18} /> {passwordStatusMsg}
          </div>
        )}

        {passwordErrorMsg && (
          <div style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.4)', color: '#fb7185', padding: '12px 18px', borderRadius: 'var(--radius-md)', marginBottom: '18px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={18} /> {passwordErrorMsg}
          </div>
        )}

        <form onSubmit={handleChangeOwnerPassword}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Current Password
              </label>
              <input
                type="password"
                className="input-field"
                placeholder="Enter current password"
                value={profileCurrentPassword}
                onChange={e => setProfileCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                New Password (6+ characters)
              </label>
              <input
                type="password"
                className="input-field"
                placeholder="Enter new password"
                value={profileNewPassword}
                onChange={e => setProfileNewPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                Confirm New Password
              </label>
              <input
                type="password"
                className="input-field"
                placeholder="Confirm new password"
                value={profileConfirmPassword}
                onChange={e => setProfileConfirmPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              className="btn btn-secondary"
              disabled={passwordSaving || !profileCurrentPassword || profileNewPassword.length < 6 || profileNewPassword !== profileConfirmPassword}
              style={{ padding: '10px 20px' }}
            >
              {passwordSaving ? 'Updating...' : 'Change Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

