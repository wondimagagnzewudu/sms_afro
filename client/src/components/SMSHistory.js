import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Eye, Calendar, MessageSquare, Users, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const SMSHistory = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  useEffect(() => {
    fetchLogs();
  }, [pagination.page]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/sms/history?page=${pagination.page}&limit=${pagination.limit}`);
      setLogs(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching SMS history:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogDetails = async (logId) => {
    try {
      const response = await axios.get(`/api/sms/history/${logId}`);
      setSelectedLog(response.data.data);
    } catch (error) {
      console.error('Error fetching log details:', error);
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

  const getStatusBadge = (log) => {
    if (log.successCount === log.totalRecipients) {
      return <span className="badge badge-success">Complete</span>;
    } else if (log.successCount > 0) {
      return <span className="badge badge-warning">Partial</span>;
    } else {
      return <span className="badge badge-danger">Failed</span>;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle size={16} style={{ color: '#28a745' }} />;
      case 'failed':
        return <XCircle size={16} style={{ color: '#dc3545' }} />;
      default:
        return <AlertCircle size={16} style={{ color: '#ffc107' }} />;
    }
  };

  if (loading && logs.length === 0) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="mb-4">
        <h1>SMS History</h1>
        <p style={{ color: '#666', marginTop: '8px' }}>
          View your SMS sending history and detailed results
        </p>
      </div>

      {logs.length === 0 ? (
        <div className="card text-center">
          <MessageSquare size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
          <h3>No SMS History</h3>
          <p style={{ color: '#666', marginBottom: '20px' }}>
            You haven't sent any SMS messages yet.
          </p>
          <a href="/send-sms" className="btn btn-primary">
            Send Your First SMS
          </a>
        </div>
      ) : (
        <>
          <div className="card">
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Recipients</th>
                    <th>Success Rate</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td>
                        <div className="flex items-center gap-2">
                          {log.type === 'bulk' ? <Users size={16} /> : <MessageSquare size={16} />}
                          <span className="badge badge-secondary">
                            {log.type}
                          </span>
                        </div>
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
                      <td>{getStatusBadge(log)}</td>
                      <td>
                        <button
                          className="btn btn-secondary"
                          onClick={() => fetchLogDetails(log._id)}
                          style={{ padding: '4px 8px' }}
                        >
                          <Eye size={14} />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => setPagination({...pagination, page: pagination.page - 1})}
                  disabled={pagination.page === 1}
                >
                  Previous
                </button>
                
                <span>
                  Page {pagination.page} of {pagination.pages}
                </span>
                
                <button
                  onClick={() => setPagination({...pagination, page: pagination.page + 1})}
                  disabled={pagination.page === pagination.pages}
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* Log Details Modal */}
          {selectedLog && (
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
                maxWidth: '800px',
                maxHeight: '80vh',
                overflow: 'auto',
                width: '90%'
              }}>
                <div className="flex items-center justify-between mb-4">
                  <h2>SMS Log Details</h2>
                  <button
                    className="btn btn-secondary"
                    onClick={() => setSelectedLog(null)}
                  >
                    Close
                  </button>
                </div>

                <div className="mb-4">
                  <div className="flex gap-4 mb-4">
                    <div>
                      <strong>Type:</strong> {selectedLog.type}
                    </div>
                    <div>
                      <strong>Total Recipients:</strong> {selectedLog.totalRecipients}
                    </div>
                    <div>
                      <strong>Success:</strong> {selectedLog.successCount}
                    </div>
                    <div>
                      <strong>Failed:</strong> {selectedLog.failedCount}
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div>
                      <strong>Sender:</strong> {selectedLog.sender || 'Default'}
                    </div>
                    <div>
                      <strong>Date:</strong> {formatDate(selectedLog.createdAt)}
                    </div>
                  </div>
                </div>

                <h3 style={{ marginBottom: '16px' }}>Recipients Details</h3>
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Phone Number</th>
                        <th>Message</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedLog.recipients.map((recipient, index) => (
                        <tr key={index}>
                          <td>{recipient.phoneNumber}</td>
                          <td style={{ 
                            maxWidth: '300px', 
                            overflow: 'hidden', 
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}>
                            {recipient.message}
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(recipient.status)}
                              <span className={`badge ${
                                recipient.status === 'success' 
                                  ? 'badge-success' 
                                  : 'badge-danger'
                              }`}>
                                {recipient.status}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SMSHistory;