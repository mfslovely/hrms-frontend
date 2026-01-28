import { useState, useEffect } from 'react';
import { dashboardAPI, employeeAPI, attendanceAPI } from '../api/api';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, employeesRes, attendanceRes] = await Promise.all([
        dashboardAPI.getStats(),
        employeeAPI.getAll(),
        attendanceAPI.getAll()
      ]);

      setStats(statsRes.data);
      setRecentEmployees(employeesRes.data.slice(0, 5));
      setRecentAttendance(attendanceRes.data.slice(0, 5));
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading message="Loading dashboard..." />;
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <span>⚠️</span>
        <div>
          <strong>Error:</strong> {error}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex-between mb-4">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '0.5rem' }}>
            Dashboard
          </h1>
          <p className="text-secondary">
            Overview of your HR management system
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div className="stat-card">
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>👥</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--primary-color)' }}>
            {stats?.total_employees || 0}
          </div>
          <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
            Total Employees
          </div>
        </div>

        <div className="stat-card">
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📊</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--success-color)' }}>
            {stats?.total_attendance_records || 0}
          </div>
          <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
            Attendance Records
          </div>
        </div>

        <div className="stat-card">
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✅</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--success-color)' }}>
            {stats?.present_today || 0}
          </div>
          <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
            Present Today
          </div>
        </div>

        <div className="stat-card">
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>❌</div>
          <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--danger-color)' }}>
            {stats?.absent_today || 0}
          </div>
          <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
            Absent Today
          </div>
        </div>
      </div>

      {/* Recent Data */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        {/* Recent Employees */}
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>
            Recent Employees
          </h2>
          {recentEmployees.length === 0 ? (
            <EmptyState
              icon="👥"
              title="No Employees"
              message="Start by adding your first employee"
            />
          ) : (
            <div>
              {recentEmployees.map((employee) => (
                <div 
                  key={employee.id}
                  style={{
                    padding: '0.75rem',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '500' }}>{employee.full_name}</div>
                    <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
                      {employee.department}
                    </div>
                  </div>
                  <div className="badge badge-info">{employee.employee_id}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Attendance */}
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>
            Recent Attendance
          </h2>
          {recentAttendance.length === 0 ? (
            <EmptyState
              icon="📊"
              title="No Attendance Records"
              message="Start marking attendance for your employees"
            />
          ) : (
            <div>
              {recentAttendance.map((record) => (
                <div 
                  key={record.id}
                  style={{
                    padding: '0.75rem',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '500' }}>{record.employee.full_name}</div>
                    <div className="text-secondary" style={{ fontSize: '0.875rem' }}>
                      {new Date(record.date).toLocaleDateString()}
                    </div>
                  </div>
                  <span className={`badge ${record.status === 'Present' ? 'badge-success' : 'badge-danger'}`}>
                    {record.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;