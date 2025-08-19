import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Send, Plus, Trash2, MessageSquare, Users } from 'lucide-react';

const SendSMS = () => {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('bulk');
  const [loading, setLoading] = useState(false);
  
  // Bulk SMS state
  const [bulkData, setBulkData] = useState({
    phoneNumbers: '',
    message: '',
    identifier_id: '',
    sender: '',
    callback: ''
  });

  // Individual SMS state
  const [individualMessages, setIndividualMessages] = useState([
    { phoneNumber: '', message: '' }
  ]);
  const [individualData, setIndividualData] = useState({
    identifier_id: '',
    sender: '',
    callback: ''
  });

  const handleBulkChange = (e) => {
    setBulkData({
      ...bulkData,
      [e.target.name]: e.target.value
    });
  };

  const handleIndividualChange = (index, field, value) => {
    const updated = [...individualMessages];
    updated[index][field] = value;
    setIndividualMessages(updated);
  };

  const addIndividualMessage = () => {
    setIndividualMessages([...individualMessages, { phoneNumber: '', message: '' }]);
  };

  const removeIndividualMessage = (index) => {
    if (individualMessages.length > 1) {
      const updated = individualMessages.filter((_, i) => i !== index);
      setIndividualMessages(updated);
    }
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const phoneNumbers = bulkData.phoneNumbers
        .split('\n')
        .map(num => num.trim())
        .filter(num => num.length > 0);

      if (phoneNumbers.length === 0) {
        toast.error('Please enter at least one phone number');
        setLoading(false);
        return;
      }

      const response = await axios.post('/api/sms/send-bulk-sms', {
        phoneNumbers,
        message: bulkData.message,
        identifier_id: bulkData.identifier_id,
        sender: bulkData.sender || undefined,
        callback: bulkData.callback || undefined
      });

      toast.success(response.data.message);
      
      // Reset form
      setBulkData({
        phoneNumbers: '',
        message: '',
        identifier_id: '',
        sender: '',
        callback: ''
      });

      // Refresh user data to update quota
      await refreshUser();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send SMS';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleIndividualSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const validMessages = individualMessages.filter(
        msg => msg.phoneNumber.trim() && msg.message.trim()
      );

      if (validMessages.length === 0) {
        toast.error('Please enter at least one valid phone number and message');
        setLoading(false);
        return;
      }

      const response = await axios.post('/api/sms/send-individual-sms', {
        messages: validMessages,
        identifier_id: individualData.identifier_id,
        sender: individualData.sender || undefined,
        callback: individualData.callback || undefined
      });

      toast.success(response.data.message);
      
      // Reset form
      setIndividualMessages([{ phoneNumber: '', message: '' }]);
      setIndividualData({
        identifier_id: '',
        sender: '',
        callback: ''
      });

      // Refresh user data to update quota
      await refreshUser();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send SMS';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="mb-4">
        <h1>Send SMS</h1>
        <p style={{ color: '#666', marginTop: '8px' }}>
          You have {user.smsQuota - user.smsUsed} SMS credits remaining
        </p>
      </div>

      {/* Quota Warning */}
      {user.smsQuota - user.smsUsed <= 10 && (
        <div className="alert alert-warning">
          <MessageSquare size={16} style={{ marginRight: '8px' }} />
          You're running low on SMS credits. Contact your administrator to increase your quota.
        </div>
      )}

      {/* Tab Navigation */}
      <div className="card">
        <div style={{ borderBottom: '1px solid #ddd', marginBottom: '20px' }}>
          <div className="flex gap-4">
            <button
              className={`btn ${activeTab === 'bulk' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('bulk')}
            >
              <Users size={16} />
              Bulk SMS
            </button>
            <button
              className={`btn ${activeTab === 'individual' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('individual')}
            >
              <MessageSquare size={16} />
              Individual SMS
            </button>
          </div>
        </div>

        {/* Bulk SMS Tab */}
        {activeTab === 'bulk' && (
          <form onSubmit={handleBulkSubmit}>
            <div className="form-group">
              <label className="form-label">Phone Numbers (one per line)</label>
              <textarea
                name="phoneNumbers"
                className="form-input form-textarea"
                value={bulkData.phoneNumbers}
                onChange={handleBulkChange}
                required
                placeholder="Enter phone numbers, one per line:&#10;+1234567890&#10;+0987654321"
                rows="6"
              />
              <small style={{ color: '#666' }}>
                Enter phone numbers with country code (e.g., +1234567890)
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea
                name="message"
                className="form-input form-textarea"
                value={bulkData.message}
                onChange={handleBulkChange}
                required
                placeholder="Enter your message here..."
                rows="4"
                maxLength="1600"
              />
              <small style={{ color: '#666' }}>
                {bulkData.message.length}/1600 characters
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">Identifier ID *</label>
              <input
                type="text"
                name="identifier_id"
                className="form-input"
                value={bulkData.identifier_id}
                onChange={handleBulkChange}
                required
                placeholder="Enter identifier ID"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Sender (optional)</label>
              <input
                type="text"
                name="sender"
                className="form-input"
                value={bulkData.sender}
                onChange={handleBulkChange}
                placeholder="Enter sender name"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Callback URL (optional)</label>
              <input
                type="url"
                name="callback"
                className="form-input"
                value={bulkData.callback}
                onChange={handleBulkChange}
                placeholder="Enter callback URL"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || (user.smsQuota - user.smsUsed) <= 0}
            >
              {loading ? (
                <div className="spinner" style={{ width: '16px', height: '16px' }}></div>
              ) : (
                <>
                  <Send size={16} />
                  Send Bulk SMS
                </>
              )}
            </button>
          </form>
        )}

        {/* Individual SMS Tab */}
        {activeTab === 'individual' && (
          <form onSubmit={handleIndividualSubmit}>
            <div className="form-group">
              <label className="form-label">Messages</label>
              {individualMessages.map((msg, index) => (
                <div key={index} style={{ 
                  border: '1px solid #ddd', 
                  borderRadius: '6px', 
                  padding: '16px', 
                  marginBottom: '16px' 
                }}>
                  <div className="flex items-center justify-between mb-4">
                    <h4>Message {index + 1}</h4>
                    {individualMessages.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => removeIndividualMessage(index)}
                        style={{ padding: '4px 8px' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      className="form-input"
                      value={msg.phoneNumber}
                      onChange={(e) => handleIndividualChange(index, 'phoneNumber', e.target.value)}
                      placeholder="+1234567890"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Message</label>
                    <textarea
                      className="form-input form-textarea"
                      value={msg.message}
                      onChange={(e) => handleIndividualChange(index, 'message', e.target.value)}
                      placeholder="Enter message for this recipient..."
                      rows="3"
                      maxLength="1600"
                      required
                    />
                    <small style={{ color: '#666' }}>
                      {msg.message.length}/1600 characters
                    </small>
                  </div>
                </div>
              ))}
              
              <button
                type="button"
                className="btn btn-secondary"
                onClick={addIndividualMessage}
              >
                <Plus size={16} />
                Add Another Message
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Identifier ID *</label>
              <input
                type="text"
                name="identifier_id"
                className="form-input"
                value={individualData.identifier_id}
                onChange={(e) => setIndividualData({...individualData, identifier_id: e.target.value})}
                required
                placeholder="Enter identifier ID"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Sender (optional)</label>
              <input
                type="text"
                name="sender"
                className="form-input"
                value={individualData.sender}
                onChange={(e) => setIndividualData({...individualData, sender: e.target.value})}
                placeholder="Enter sender name"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Callback URL (optional)</label>
              <input
                type="url"
                name="callback"
                className="form-input"
                value={individualData.callback}
                onChange={(e) => setIndividualData({...individualData, callback: e.target.value})}
                placeholder="Enter callback URL"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || (user.smsQuota - user.smsUsed) <= 0}
            >
              {loading ? (
                <div className="spinner" style={{ width: '16px', height: '16px' }}></div>
              ) : (
                <>
                  <Send size={16} />
                  Send Individual SMS
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default SendSMS;