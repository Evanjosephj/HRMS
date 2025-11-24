import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Dashboard.css';

function Dashboard({ onLogout }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = async () => {
    onLogout();
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h1>HRMS Dashboard</h1>
        <div className="nav-links">
          <Link to="/dashboard">Home</Link>
          <Link to="/employees">Employees</Link>
          <Link to="/teams">Teams</Link>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>
      <div className="dashboard-content">
        <h2>Welcome, {user.name}!</h2>
        <p>Organisation: {user.organisation}</p>
        <div className="cards">
          <div className="card">
            <h3>👥 Manage Employees</h3>
            <p>Add, edit, and manage employee records</p>
            <Link to="/employees" className="card-btn">Go to Employees</Link>
          </div>
          <div className="card">
            <h3>🏢 Manage Teams</h3>
            <p>Create teams and assign employees</p>
            <Link to="/teams" className="card-btn">Go to Teams</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;