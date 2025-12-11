import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css'; 

const Navbar = ({ isAuthenticated, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <ul className="navbar-list">
        {!isAuthenticated ? (
          <>
            <li className="navbar-item">
              <Link to="/signup" className="navbar-link">Sign Up</Link>
            </li>
            <li className="navbar-item">
              <Link to="/login" className="navbar-link">Login</Link>
            </li>
          </>
        ) : (
          <>
            <li className="navbar-item">
              <Link to="/kanban" className="navbar-link">Kanban Board</Link>
            </li>
            <li className="navbar-item">
              <button onClick={handleLogout} className="navbar-button logout-button">
                Logout
              </button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
