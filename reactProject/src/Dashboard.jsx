import React from 'react';
import { Link } from 'react-router-dom';
import './styles/Dashboard.css';

export default function Dashboard() {
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-title">CDG Dashboard</div>
        <div className="dashboard-user">Hello, Admin</div>
      </div>
      <div className="dashboard-cards">
        <div className="dashboard-card">
          <div className="dashboard-card-title">Total Sales</div>
          <div className="dashboard-card-value">$1,200</div>
        </div>
        <div className="dashboard-card">
          <div className="dashboard-card-title">Active Users</div>
          <div className="dashboard-card-value">120</div>
        </div>
        <div className="dashboard-card">
          <div className="dashboard-card-title">Orders</div>
          <div className="dashboard-card-value">32</div>
        </div>
      </div>
      <div className="dashboard-tasks">
        <div className="dashboard-tasks-title">Quick Actions</div>
        <div className="dashboard-actions">
          <Link to="/checkouts" className="dashboard-action-btn">
            View Checkout History
          </Link>
          <Link to="/" className="dashboard-action-btn">
            Manage Products
          </Link>
        </div>
      </div>
    </div>
  );
}