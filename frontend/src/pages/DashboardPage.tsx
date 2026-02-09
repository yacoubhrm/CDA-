import { useAuth } from '../contexts/AuthContext';
import { Navigation } from '../components/Navigation';
import { Link } from 'react-router-dom';

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <>
      <Navigation />
      <div className="container">
        <h1 className="page-title">Dashboard</h1>
        
        <div className="card">
          <h2>Welcome, {user?.firstName} {user?.lastName}!</h2>
          <p>Role: <strong>{user?.role}</strong></p>
        </div>

        <div className="stats-grid">
          <Link to="/schedule" style={{ textDecoration: 'none' }}>
            <div className="stat-card">
              <div className="stat-value">📅</div>
              <div className="stat-label">View Schedule</div>
            </div>
          </Link>

          <Link to="/grades" style={{ textDecoration: 'none' }}>
            <div className="stat-card">
              <div className="stat-value">📊</div>
              <div className="stat-label">View Grades</div>
            </div>
          </Link>

          {(user?.role === 'ADMIN' || user?.role === 'TEACHER') && (
            <Link to="/grades/entry" style={{ textDecoration: 'none' }}>
              <div className="stat-card">
                <div className="stat-value">✏️</div>
                <div className="stat-label">Enter Grades</div>
              </div>
            </Link>
          )}
        </div>

        {user?.role === 'ADMIN' && (
          <div className="card">
            <h3>Admin Quick Actions</h3>
            <p>As an administrator, you can manage users, classes, subjects, and assignments.</p>
          </div>
        )}

        {user?.role === 'TEACHER' && (
          <div className="card">
            <h3>Teacher Quick Actions</h3>
            <p>View your schedule and enter grades for your assigned classes.</p>
          </div>
        )}

        {user?.role === 'STUDENT' && (
          <div className="card">
            <h3>Student Quick Actions</h3>
            <p>View your schedule, grades, and averages.</p>
          </div>
        )}
      </div>
    </>
  );
}
