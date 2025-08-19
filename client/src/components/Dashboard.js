import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { MessageSquare, Send, History, Users, BarChart3, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [historyResponse, adminStatsResponse] = await Promise.all([
        axios.get('/api/sms/history?limit=5'),
        user.role === 'admin' ? axios.get('/api/admin/stats') : Promise.resolve(null)
      ]);

      setRecentLogs(historyResponse.data.data);
      if (adminStatsResponse) {
        setStats(adminStatsResponse.data.stats);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="mb-4">
        <h1>Welcome back, {user.username}!</h1>
        <p style={{ color: '#666', marginTop: '8px' }}>
          Here's an overview of your SMS management system
        </p>
      </div>

      {/* User Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{user.smsQuota - user.smsUsed}</div>
          <div className="stat-label">SMS Remaining</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{user.smsUsed}</div>
          <div className="stat-label">SMS Used</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{user.smsQuota}</div>
          <div className="stat-label">Total Quota</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">
            {user.smsQuota > 0 ? Math.round((user.smsUsed / user.smsQuota) * 100) : 0}%
          </div>
          <div className="stat-label">Usage Percentage</div>
        </div>
      </div>

      {/* Admin Stats */}
      {user.role === 'admin' && stats && (
        <>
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
              <div className="stat-number">{stats.sms.totalSent}</div>
              <div className="stat-label">SMS Sent</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.quota.remaining}</div>
              <div className="stat-label">Total Quota Remaining</div>
            </div>
          </div>
        </>
      )}

      {/* Quick Actions */}
      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>Quick Actions</h2>
        <div className="flex gap-4">
          <Link to="/send-sms" className="btn btn-primary">
            <Send size={16} />
            Send SMS
          </Link>
          <Link to="/history" className="btn btn-secondary">
            <History size={16} />
            View History
          </Link>
          {user.role === 'admin' && (
            <Link to="/admin" className="btn btn-secondary">
              <Users size={16} />
              Admin Panel
            </Link>
          )}
        </div>
      </div>

      {/* Recent SMS Logs */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2>Recent SMS Activity</h2>
          <Link to="/history" className="btn btn-secondary">
            View All
          </Link>
        </div>

        {recentLogs.length === 0 ? (
          <div className="text-center" style={{ padding: '40px', color: '#666' }}>
            <MessageSquare size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
            <p>No SMS activity yet</p>
            <Link to="/send-sms" className="btn btn-primary" style={{ marginTop: '16px' }}>
              Send Your First SMS
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Recipients</th>
                  <th>Success Rate</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs.map((log) => (
                  <tr key={log._id}>
                    <td>
                      <span className="badge badge-secondary">
                        {log.type}
                      </span>
                    </td>
                    <td>{log.totalRecipients}</td>
                    <td>
                      {log.totalRecipients > 0 
                        ? `${Math.round((log.successCount / log.totalRecipients) * 100)}%`
                        : '0%'
                      }
                    </td>
                    <td>{formatDate(log.createdAt)}</td>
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
        )}
      </div>

      {/* Usage Warning */}
      {user.smsQuota > 0 && (user.smsUsed / user.smsQuota) > 0.8 && (
        <div className="alert alert-warning">
          <TrendingUp size={16} style={{ marginRight: '8px' }} />
          You've used {Math.round((user.smsUsed / user.smsQuota) * 100)}% of your SMS quota. 
          Consider contacting your administrator if you need more credits.
        </div>
      )}
    </div>
  );
};

export default Dashboard;