import { useAuth } from '../components/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import '../assets/styles/Dashboard.css'; // Corrected import path

function UserDashboard() {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="error-container">
        <h2>Authentication Required</h2>
        <p>Please log in to access your dashboard.</p>
        <Link to="/login" className="auth-link">
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>Welcome, {user.name || 'User'}!</h2>
        <p>Email: {user.email}</p>
        {user.createdAt && (
          <p className="member-since">
            Member since: {new Date(user.createdAt).toLocaleDateString()}
          </p>
        )}
      </div>

      <div className="dashboard-sections">
        <section className="dashboard-card">
          <h3>Order History</h3>
          <p>View and track your recent orders</p>
          <Link to="/orders" className="dashboard-link">
            View Orders
          </Link>
        </section>

        <section className="dashboard-card">
          <h3>Account Settings</h3>
          <p>Update your personal information</p>
          <Link to="/account-settings" className="dashboard-link">
            Manage Account
          </Link>
        </section>

        <section className="dashboard-card">
          <h3>Wishlist</h3>
          <p>Your saved items</p>
          <Link to="/wishlist" className="dashboard-link">
            View Wishlist
          </Link>
        </section>
      </div>

      <div className="dashboard-actions">
        <button 
          onClick={() => {
            logout();
            navigate('/');
          }} 
          className="logout-btn"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}

export default UserDashboard;