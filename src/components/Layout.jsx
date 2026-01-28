import { Link, useLocation } from 'react-router-dom';

const Layout = ({ children }) => {
  const location = useLocation();

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">
            <span>👥</span>
            <span>HRMS</span>
          </Link>
          <nav className="nav">
            <Link 
              to="/" 
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              Dashboard
            </Link>
            <Link 
              to="/employees" 
              className={`nav-link ${location.pathname === '/employees' ? 'active' : ''}`}
            >
              Employees
            </Link>
            <Link 
              to="/attendance" 
              className={`nav-link ${location.pathname === '/attendance' ? 'active' : ''}`}
            >
              Attendance
            </Link>
          </nav>
        </div>
      </header>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;