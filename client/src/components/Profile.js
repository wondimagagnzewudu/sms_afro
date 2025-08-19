import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Calendar, MessageSquare, Save } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    username: user?.username || ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    await updateProfile(formData);
    setLoading(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="container">
      <div className="mb-4">
        <h1>Profile Settings</h1>
        <p style={{ color: '#666', marginTop: '8px' }}>
          Manage your account information and settings
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Profile Information */}
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>Account Information</h2>
          
          <div style={{ marginBottom: '20px' }}>
            <div className="flex items-center gap-2 mb-2">
              <User size={16} />
              <strong>Username</strong>
            </div>
            <p style={{ color: '#666', marginLeft: '24px' }}>{user.username}</p>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div className="flex items-center gap-2 mb-2">
              <Mail size={16} />
              <strong>Email Address</strong>
            </div>
            <p style={{ color: '#666', marginLeft: '24px' }}>{user.email}</p>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={16} />
              <strong>Member Since</strong>
            </div>
            <p style={{ color: '#666', marginLeft: '24px' }}>
              {formatDate(user.createdAt)}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <strong>Account Role</strong>
            </div>
            <span className={`badge ${user.role === 'admin' ? 'badge-success' : 'badge-secondary'}`}>
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </span>
          </div>
        </div>

        {/* SMS Usage Statistics */}
        <div className="card">
          <h2 style={{ marginBottom: '20px' }}>SMS Usage</h2>
          
          <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="stat-card">
              <div className="stat-number">{user.smsUsed}</div>
              <div className="stat-label">SMS Sent</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{user.smsQuota - user.smsUsed}</div>
              <div className="stat-label">SMS Remaining</div>
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <div className="flex items-center justify-between mb-2">
              <span>Usage Progress</span>
              <span>{user.smsQuota > 0 ? Math.round((user.smsUsed / user.smsQuota) * 100) : 0}%</span>
            </div>
            <div style={{
              width: '100%',
              height: '8px',
              backgroundColor: '#e9ecef',
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${user.smsQuota > 0 ? (user.smsUsed / user.smsQuota) * 100 : 0}%`,
                height: '100%',
                backgroundColor: user.smsUsed / user.smsQuota > 0.8 ? '#dc3545' : '#007bff',
                transition: 'width 0.3s ease'
              }}></div>
            </div>
          </div>

          <div style={{ marginTop: '20px', padding: '16px', backgroundColor: '#f8f9fa', borderRadius: '6px' }}>
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare size={16} />
              <strong>Quota Details</strong>
            </div>
            <p style={{ color: '#666', fontSize: '14px', margin: 0 }}>
              Total Quota: {user.smsQuota} SMS<br />
              Used: {user.smsUsed} SMS<br />
              Remaining: {user.smsQuota - user.smsUsed} SMS
            </p>
          </div>
        </div>
      </div>

      {/* Edit Profile Form */}
      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>Update Profile</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              <User size={16} style={{ marginRight: '8px' }} />
              Username
            </label>
            <input
              type="text"
              name="username"
              className="form-input"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your username"
              minLength="3"
              maxLength="30"
              required
            />
            <small style={{ color: '#666' }}>
              Username must be between 3 and 30 characters
            </small>
          </div>

          <div className="form-group">
            <label className="form-label">
              <Mail size={16} style={{ marginRight: '8px' }} />
              Email Address
            </label>
            <input
              type="email"
              className="form-input"
              value={user.email}
              disabled
              style={{ backgroundColor: '#f8f9fa', cursor: 'not-allowed' }}
            />
            <small style={{ color: '#666' }}>
              Email address cannot be changed. Contact administrator if needed.
            </small>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || formData.username === user.username}
          >
            {loading ? (
              <div className="spinner" style={{ width: '16px', height: '16px' }}></div>
            ) : (
              <>
                <Save size={16} />
                Update Profile
              </>
            )}
          </button>
        </form>
      </div>

      {/* Account Status */}
      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>Account Status</h2>
        
        <div className="flex items-center gap-4">
          <div>
            <strong>Status:</strong>
            <span className={`badge ${user.isActive ? 'badge-success' : 'badge-danger'}`} style={{ marginLeft: '8px' }}>
              {user.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
          
          {!user.isActive && (
            <div className="alert alert-warning" style={{ margin: 0, flex: 1 }}>
              Your account is currently inactive. Contact your administrator to reactivate it.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;