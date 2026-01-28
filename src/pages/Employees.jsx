import { useState, useEffect } from 'react';
import { employeeAPI } from '../api/api';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    employee_id: '',
    full_name: '',
    email: '',
    department: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await employeeAPI.getAll();
      setEmployees(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.employee_id.trim()) {
      errors.employee_id = 'Employee ID is required';
    }
    
    if (!formData.full_name.trim()) {
      errors.full_name = 'Full name is required';
    }
    
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format';
    }
    
    if (!formData.department.trim()) {
      errors.department = 'Department is required';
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
      await employeeAPI.create(formData);
      setIsModalOpen(false);
      setFormData({ employee_id: '', full_name: '', email: '', department: '' });
      setFormErrors({});
      await loadEmployees();
    } catch (err) {
      const errorMessage = err.response?.data?.detail || 'Failed to create employee';
      setFormErrors({ submit: errorMessage });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await employeeAPI.delete(id);
      setDeleteConfirm(null);
      await loadEmployees();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete employee');
    }
  };

  if (loading) {
    return <Loading message="Loading employees..." />;
  }

  return (
    <div>
      <div className="flex-between mb-4">
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '0.5rem' }}>
            Employees
          </h1>
          <p className="text-secondary">
            Manage your employee records
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          + Add Employee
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
            title="No Employees Yet"
            message="Start building your team by adding your first employee"
            action={
              <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
                Add Your First Employee
              </button>
            }
          />
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Present Days</th>
                  <th>Absent Days</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <span className="badge badge-info">{employee.employee_id}</span>
                    </td>
                    <td style={{ fontWeight: '500' }}>{employee.full_name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.department}</td>
                    <td>
                      <span className="badge badge-success">
                        {employee.total_present_days || 0}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-danger">
                        {employee.total_absent_days || 0}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-danger"
                        style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}
                        onClick={() => setDeleteConfirm(employee)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setFormData({ employee_id: '', full_name: '', email: '', department: '' });
          setFormErrors({});
        }}
        title="Add New Employee"
        footer={
          <>
            <button
              className="btn btn-outline"
              onClick={() => {
                setIsModalOpen(false);
                setFormData({ employee_id: '', full_name: '', email: '', department: '' });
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
              {submitting ? 'Adding...' : 'Add Employee'}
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
            <label className="form-label">Employee ID *</label>
            <input
              type="text"
              name="employee_id"
              className={`form-input ${formErrors.employee_id ? 'error' : ''}`}
              value={formData.employee_id}
              onChange={handleInputChange}
              placeholder="e.g., EMP001"
            />
            {formErrors.employee_id && (
              <div className="form-error">{formErrors.employee_id}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              name="full_name"
              className={`form-input ${formErrors.full_name ? 'error' : ''}`}
              value={formData.full_name}
              onChange={handleInputChange}
              placeholder="e.g., John Doe"
            />
            {formErrors.full_name && (
              <div className="form-error">{formErrors.full_name}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input
              type="email"
              name="email"
              className={`form-input ${formErrors.email ? 'error' : ''}`}
              value={formData.email}
              onChange={handleInputChange}
              placeholder="e.g., john.doe@company.com"
            />
            {formErrors.email && (
              <div className="form-error">{formErrors.email}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Department *</label>
            <input
              type="text"
              name="department"
              className={`form-input ${formErrors.department ? 'error' : ''}`}
              value={formData.department}
              onChange={handleInputChange}
              placeholder="e.g., Engineering"
            />
            {formErrors.department && (
              <div className="form-error">{formErrors.department}</div>
            )}
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        title="Confirm Delete"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </button>
            <button
              className="btn btn-danger"
              onClick={() => handleDelete(deleteConfirm.id)}
            >
              Delete
            </button>
          </>
        }
      >
        <p>
          Are you sure you want to delete <strong>{deleteConfirm?.full_name}</strong>? 
          This will also delete all associated attendance records. This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
};

export default Employees;