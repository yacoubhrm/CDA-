import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Navigation() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="nav">
      <div className="nav-content">
        <span className="nav-brand">School Management</span>
        <div className="nav-links">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/schedule">Schedule</Link>
          <Link to="/grades">Grades</Link>
          {(user.role === 'ADMIN' || user.role === 'TEACHER') && (
            <Link to="/grades/entry">Grade Entry</Link>
          )}
        </div>
        <div className="nav-user">
          <span>
            {user.firstName} {user.lastName} ({user.role})
          </span>
          <button onClick={handleLogout} className="btn btn-secondary" style={{ marginLeft: '10px' }}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
