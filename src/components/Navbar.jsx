import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          🎓 EduPlatform
        </Link>
        
        <ul className="navbar-menu">
          <li>
            <Link to="/" className="navbar-link">Courses</Link>
          </li>
          
          {user ? (
            <>
              <li>
                <Link to="/my-courses" className="navbar-link">My Courses</Link>
              </li>
              
              {(user.role === 'instructor' || user.role === 'admin') && (
                <li>
                  <Link to="/dashboard" className="navbar-link">Dashboard</Link>
                </li>
              )}
              
              <li style={{ color: 'white' }}>
                👤 {user.name}
              </li>
              
              <li>
                <button
                  onClick={handleLogout}
                  className="btn btn-secondary"
                  style={{ padding: '5px 15px' }}
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <li>
              <Link to="/login" className="btn btn-primary" style={{ padding: '5px 15px' }}>
                Login
              </Link>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;