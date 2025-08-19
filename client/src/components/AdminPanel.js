import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  Users, 
  MessageSquare, 
  BarChart3, 
  Settings, 
  Eye, 
  Edit, 
  UserCheck, 
  UserX,
  Calendar
} from 'lucide-react';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [smsLogs, setSmsLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [userPagination, setUserPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [logsPagination, setLogsPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });

  useEffect(() => {
    if (activeTab === 'stats') {
      fetchStats();
    } else if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'logs') {
      fetchSmsLogs();
    }
  }, [activeTab, userPagination.page, logsPagination.page]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/stats');
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/admin/users?page=${userPagination.page}&limit=${userPagination.limit}`);
      setUsers(response.data.data);
      setUserPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const fetchSmsLogs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/admin/sms-logs?page=${logsPagination.page}&limit=${logsPagination.limit}`);
      setSmsLogs(response.data.data);
      setLogsPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching SMS logs:', error);
      toast.error('Failed to fetch SMS logs');
    } finally {
      setLoading(false);
    }
  };

  const updateUserQuota = async (userId, newQuota) => {
    try {
      await axios.put(`/api/admin/users/${userId}/quota`, { smsQuota: newQuota });
      toast.success('User quota updated successfully');
      fetchUsers();
      setEditingUser(null);
    } catch (error) {
      console.error('Error updating user quota:', error);
      toast.error('Failed to update user quota');
    }
  };

  const toggleUserStatus = async (userId, isActive) => {
    try {
      await axios.put(`/api/admin/users/${userId}/status`, { isActive });
      toast.success(`User ${isActive ? 'activated' : 'deactivated'} successfully`);
      fetchUsers();
    } catch (error) {
      console.error('Error updating user status:', error);
      toast.error('Failed to update user status');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading && activeTab === 'stats' && !stats) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="mb-4">
        <h1>Admin Panel</h1>
        <p style={{ color: '#666', marginTop: '8px' }}>
          Manage users, monitor system statistics, and view SMS logs
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="card">
        <div style={{ borderBottom: '1px solid #ddd', marginBottom: '20px' }}>
          <div className="flex gap-4">
            <button
              className={`btn ${activeTab === 'stats' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('stats')}
            >
              <BarChart3 size={16} />
              Statistics
            </button>
            <button
              className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('users')}
            >
              <Users size={16} />
              Users
            </button>
            <button
              className={`btn ${activeTab === 'logs' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('logs')}
            >
              <MessageSquare size={16} />
              SMS Logs
            </button>
          </div>
        </div>

        {/* Statistics Tab */}
        {activeTab === 'stats' && stats && (
          <div>
            <h2 style={{ marginBottom: '20px' }}>System Statistics</h2>
            
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-number">{stats.users.total}</div>
                <div className="stat-label">Total Users</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.users.active}</div>
                <div className="stat-label">Active Users</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.users.inactive}</div>
                <div className="stat-label">Inactive Users</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.sms.totalSent}</div>
                <div className="stat-label">Total SMS Sent</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.sms.totalFailed}</div>
                <div className="stat-label">Failed SMS</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.sms.totalLogs}</div>
                <div className="stat-label">SMS Logs</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.quota.totalQuota}</div>
                <div className="stat-label">Total Quota</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.quota.remaining}</div>
                <div className="stat-label">Quota Remaining</div>
              </div>
            </div>

            <div style={{ marginTop: '30px' }}>
              <h3>System Health</h3>
              <div style={{ marginTop: '16px' }}>
                <div className="flex items-center justify-between mb-2">
                  <span>Overall Quota Usage</span>
                  <span>
                    {stats.quota.totalQuota > 0 
                      ? Math.round(((stats.quota.totalQuota - stats.quota.remaining) / stats.quota.totalQuota) * 100)
                      : 0
                    }%
                  </span>
                </div>
                <div style={{
                  width: '100%',
                  height: '8px',
                  backgroundColor: '#e9ecef',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${stats.quota.totalQuota > 0 
                      ? ((stats.quota.totalQuota - stats.quota.remaining) / stats.quota.totalQuota) * 100
                      : 0
                    }%`,
                    height: '100%',
                    backgroundColor: '#007bff',
                    transition: 'width 0.3s ease'
                  }}></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div>
            <h2 style={{ marginBottom: '20px' }}>User Management</h2>
            
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
              </div>
            ) : (
              <>
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>SMS Usage</th>
                        <th>Status</th>
                        <th>Joined</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user._id}>
                          <td>
                            <div className="flex items-center gap-2">
                              <Users size={16} />
                              {user.username}
                            </div>
                          </td>
                          <td>{user.email}</td>
                          <td>
                            <span className={`badge ${user.role === 'admin' ? 'badge-success' : 'badge-secondary'}`}>
                              {user.role}
                            </span>
                          </td>
                          <td>
                            <div>
                              {user.smsUsed} / {user.smsQuota}
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                {user.smsQuota > 0 ? Math.round((user.smsUsed / user.smsQuota) * 100) : 0}% used
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${user.isActive ? 'badge-success' : 'badge-danger'}`}>
                              {user.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>{formatDate(user.createdAt)}</td>
                          <td>
                            <div className="flex gap-2">
                              <button
                                className="btn btn-secondary"
                                onClick={() => setEditingUser(user)}
                                style={{ padding: '4px 8px' }}
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                className={`btn ${user.isActive ? 'btn-danger' : 'btn-success'}`}
                                onClick={() => toggleUserStatus(user._id, !user.isActive)}
                                style={{ padding: '4px 8px' }}
                              >
                                {user.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* User Pagination */}
                {userPagination.pages > 1 && (
                  <div className="pagination">
                    <button
                      onClick={() => setUserPagination({...userPagination, page: userPagination.page - 1})}
                      disabled={userPagination.page === 1}
                    >
                      Previous
                    </button>
                    <span>Page {userPagination.page} of {userPagination.pages}</span>
                    <button
                      onClick={() => setUserPagination({...userPagination, page: userPagination.page + 1})}
                      disabled={userPagination.page === userPagination.pages}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* SMS Logs Tab */}
        {activeTab === 'logs' && (
          <div>
            <h2 style={{ marginBottom: '20px' }}>SMS Logs</h2>
            
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
              </div>
            ) : (
              <>
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Type</th>
                        <th>Recipients</th>
                        <th>Success Rate</th>
                        <th>Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {smsLogs.map((log) => (
                        <tr key={log._id}>
                          <td>
                            <div className="flex items-center gap-2">
                              <Users size={16} />
                              {log.userId?.username || 'Unknown'}
                            </div>
                          </td>
                          <td>
                            <span className="badge badge-secondary">
                              {log.type}
                            </span>
                          </td>
                          <td>{log.totalRecipients}</td>
                          <td>
                            <div>
                              {log.totalRecipients > 0 
                                ? `${Math.round((log.successCount / log.totalRecipients) * 100)}%`
                                : '0%'
                              }
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                {log.successCount} success, {log.failedCount} failed
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              <Calendar size={14} />
                              {formatDate(log.createdAt)}
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${
                              log.successCount === log.totalRecipients 
                                ? 'badge-success' 
                                : log.successCount > 0 
                                  ? 'badge-warning' 
                                  : 'badge-danger'
                            }`}>
                              {log.successCount === log.totalRecipients 
                                ? 'Complete' 
                                : log.successCount > 0 
                                  ? 'Partial' 
                                  : 'Failed'
                              }
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Logs Pagination */}
                {logsPagination.pages > 1 && (
                  <div className="pagination">
                    <button
                      onClick={() => setLogsPagination({...logsPagination, page: logsPagination.page - 1})}
                      disabled={logsPagination.page === 1}
                    >
                      Previous
                    </button>
                    <span>Page {logsPagination.page} of {logsPagination.pages}</span>
                    <button
                      onClick={() => setLogsPagination({...logsPagination, page: logsPagination.page + 1})}
                      disabled={logsPagination.page === logsPagination.pages}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '24px',
            maxWidth: '400px',
            width: '90%'
          }}>
            <h3 style={{ marginBottom: '20px' }}>Edit User: {editingUser.username}</h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const newQuota = parseInt(formData.get('smsQuota'));
              updateUserQuota(editingUser._id, newQuota);
            }}>
              <div className="form-group">
                <label className="form-label">SMS Quota</label>
                <input
                  type="number"
                  name="smsQuota"
                  className="form-input"
                  defaultValue={editingUser.smsQuota}
                  min="0"
                  required
                />
                <small style={{ color: '#666' }}>
                  Current usage: {editingUser.smsUsed} SMS
                </small>
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary">
                  <Settings size={16} />
                  Update Quota
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingUser(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;