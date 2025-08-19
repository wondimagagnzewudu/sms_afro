import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { MessageSquare, User, LogOut, Settings, BarChart3 } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  if (!user) {
    return null;
  }

  return (
    <nav style={{
      background: 'white',
      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
      padding: '0 20px',
      marginBottom: '20px'
    }}>
      <div className="container">
        <div className="flex items-center justify-between" style={{ height: '60px' }}>
          <div className="flex items-center gap-4">
            <Link to="/dashboard" style={{ textDecoration: 'none', color: '#007bff', fontWeight: 'bold', fontSize: '18px' }}>
              <MessageSquare size={24} style={{ display: 'inline', marginRight: '8px' }} />
              SMS Manager
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className={`btn ${isActive('/dashboard') ? 'btn-primary' : 'btn-secondary'}`}
              style={{ textDecoration: 'none' }}
            >
              <BarChart3 size={16} />
              Dashboard
            </Link>

            <Link
              to="/send-sms"
              className={`btn ${isActive('/send-sms') ? 'btn-primary' : 'btn-secondary'}`}
              style={{ textDecoration: 'none' }}
            >
              <MessageSquare size={16} />
              Send SMS
            </Link>

            <Link
              to="/history"
              className={`btn ${isActive('/history') ? 'btn-primary' : 'btn-secondary'}`}
              style={{ textDecoration: 'none' }}
            >
              History
            </Link>

            {user.role === 'admin' && (
              <Link
                to="/admin"
                className={`btn ${isActive('/admin') ? 'btn-primary' : 'btn-secondary'}`}
                style={{ textDecoration: 'none' }}
              >
                <Settings size={16} />
                Admin
              </Link>
            )}

            <div style={{ position: 'relative', display: 'inline-block' }}>
              <button
                className="btn btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                onClick={() => {
                  const dropdown = document.getElementById('user-dropdown');
                  dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
                }}
              >
                <User size={16} />
                {user.username}
              </button>
              
              <div
                id="user-dropdown"
                style={{
                  display: 'none',
                  position: 'absolute',
                  right: 0,
                  top: '100%',
                  background: 'white',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
                  minWidth: '150px',
                  zIndex: 1000
                }}
              >
                <Link
                  to="/profile"
                  style={{
                    display: 'block',
                    padding: '12px 16px',
                    textDecoration: 'none',
                    color: '#333',
                    borderBottom: '1px solid #eee'
                  }}
                  onClick={() => {
                    document.getElementById('user-dropdown').style.display = 'none';
                  }}
                >
                  <User size={16} style={{ marginRight: '8px' }} />
                  Profile
                </Link>
                <button
                  onClick={() => {
                    logout();
                    document.getElementById('user-dropdown').style.display = 'none';
                  }}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: 'none',
                    background: 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                    color: '#dc3545'
                  }}
                >
                  <LogOut size={16} style={{ marginRight: '8px' }} />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;