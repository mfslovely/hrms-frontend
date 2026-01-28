import { useState, useEffect } from 'react';
import { attendanceAPI, employeeAPI } from '../api/api';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';

const Attendance = () => {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterDate, setFilterDate] = useState('');
  const [filterEmployee, setFilterEmployee] = useState('');
  const [formData, setFormData] = useState({
    employee_id: '',
    date: new Date().toISOString().split('T')[0],
    status: 'Present'
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [attendanceRes, employeesRes] = await Promise.all([
        attendanceAPI.getAll(),
        employeeAPI.getAll()
      ]);
      setAttendanceRecords(attendanceRes.data);
      setEmployees(employeesRes.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.employee_id) {
      errors.employee_id = 'Please select an employee';
    }
    
    if (!formData.date) {
      errors.date = 'Date is required';
    }
    
    if (!formData.status) {
      errors.status = 'Status is required';
    }
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      await attendanceAPI.create({
        employee_id: parseInt(formData.employee_id),
        date: formData.date,
        status: formData.status
      });
      setIsModalOpen(false);
      setFormData({
        employee_id: '',
        date: new Date().toISOString().split('T')[0],
        status: 'Present'
      });
      setFormErrors({});
      await loadData();
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Failed to mark attendance';
      setFormErrors({ submit: errorMessage });
    } finally {
      setSubmitting(false);
    }
  };

  const getFilteredRecords = () => {
    let filtered = [...attendanceRecords];
    
    if (filterEmployee) {
      filtered = filtered.filter(record => 
        record.employee_id === parseInt(filterEmployee)
      );
    }
    
    if (filterDate) {
      filtered = filtered.filter(record => record.date === filterDate);
    }
    
    return filtered;
  };

  if (loading) {
    return <Loading message="Loading attendance records..." />;
  }

  const filteredRecords = getFilteredRecords();

  return (
    <div>
      <div className="flex-between mb-4">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '0.5rem' }}>
            Attendance
          </h1>
          <p className="text-secondary">
            Track and manage employee attendance
          </p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => setIsModalOpen(true)}
          disabled={employees.length === 0}
        >
          + Mark Attendance
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <span>⚠️</span>
          <div>
            <strong>Error:</strong> {error}
          </div>
        </div>
      )}

      {employees.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="👥"
            title="No Employees Available"
            message="Please add employees first before marking attendance"
          />
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="card mb-4">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Filter by Employee</label>
                <select
                  className="form-select"
                  value={filterEmployee}
                  onChange={(e) => setFilterEmployee(e.target.value)}
                >
                  <option value="">All Employees</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.full_name} ({emp.employee_id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Filter by Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                />
              </div>

              {(filterEmployee || filterDate) && (
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button
                    className="btn btn-outline"
                    onClick={() => {
                      setFilterEmployee('');
                      setFilterDate('');
                    }}
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Attendance Records */}
          {filteredRecords.length === 0 ? (
            <div className="card">
              <EmptyState
                icon="📊"
                title="No Attendance Records"
                message={
                  filterEmployee || filterDate
                    ? "No records found for the selected filters"
                    : "Start marking attendance for your employees"
                }
                action={
                  !filterEmployee && !filterDate && (
                    <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
                      Mark First Attendance
                    </button>
                  )
                }
              />
            </div>
          ) : (
            <div className="card">
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Employee ID</th>
                      <th>Employee Name</th>
                      <th>Department</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.map((record) => (
                      <tr key={record.id}>
                        <td style={{ fontWeight: '500' }}>
                          {new Date(record.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </td>
                        <td>
                          <span className="badge badge-info">
                            {record.employee.employee_id}
                          </span>
                        </td>
                        <td style={{ fontWeight: '500' }}>
                          {record.employee.full_name}
                        </td>
                        <td>{record.employee.department}</td>
                        <td>
                          <span className={`badge ${record.status === 'Present' ? 'badge-success' : 'badge-danger'}`}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ marginTop: '1rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Showing {filteredRecords.length} of {attendanceRecords.length} records
              </div>
            </div>
          )}
        </>
      )}

      {/* Mark Attendance Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setFormData({
            employee_id: '',
            date: new Date().toISOString().split('T')[0],
            status: 'Present'
          });
          setFormErrors({});
        }}
        title="Mark Attendance"
        footer={
          <>
            <button
              className="btn btn-outline"
              onClick={() => {
                setIsModalOpen(false);
                setFormData({
                  employee_id: '',
                  date: new Date().toISOString().split('T')[0],
                  status: 'Present'
                });
                setFormErrors({});
              }}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? 'Saving...' : 'Mark Attendance'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          {formErrors.submit && (
            <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
              <span>⚠️</span>
              <div>{formErrors.submit}</div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Employee *</label>
            <select
              name="employee_id"
              className={`form-select ${formErrors.employee_id ? 'error' : ''}`}
              value={formData.employee_id}
              onChange={handleInputChange}
            >
              <option value="">Select an employee</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.full_name} ({emp.employee_id}) - {emp.department}
                </option>
              ))}
            </select>
            {formErrors.employee_id && (
              <div className="form-error">{formErrors.employee_id}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Date *</label>
            <input
              type="date"
              name="date"
              className={`form-input ${formErrors.date ? 'error' : ''}`}
              value={formData.date}
              onChange={handleInputChange}
              max={new Date().toISOString().split('T')[0]}
            />
            {formErrors.date && (
              <div className="form-error">{formErrors.date}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Status *</label>
            <select
              name="status"
              className={`form-select ${formErrors.status ? 'error' : ''}`}
              value={formData.status}
              onChange={handleInputChange}
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
            </select>
            {formErrors.status && (
              <div className="form-error">{formErrors.status}</div>
            )}
          </div>

          <div className="alert alert-info" style={{ fontSize: '0.875rem' }}>
            <span>ℹ️</span>
            <div>
              If attendance already exists for this date, it will be updated.
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Attendance;