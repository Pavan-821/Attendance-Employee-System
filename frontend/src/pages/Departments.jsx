import React, { useState, useEffect } from 'react';
import { departmentService } from '../services/apiService';
import { Building, Users, MapPin } from 'lucide-react';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const data = await departmentService.getAllDepartments();
      setDepartments(data.departments);
    } catch (error) {
      console.error('Error fetching departments:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-column items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-600">Loading departments...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="page-header">
        <h1 className="page-title">Departments</h1>
        <p className="page-subtitle">Organizational structure and team information</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => (
          <div key={dept.id} className="stat-card">
            <div className="flex items-start justify-between mb-4">
              <div className="stat-icon stat-icon-primary">
                <Building size={24} />
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Users size={16} />
                  {dept.employee_count} employees
                </div>
              </div>
            </div>
            <h3 className="text-xl font-bold mb-2">{dept.name}</h3>
            <p className="text-gray-600 text-sm mb-4">
              {dept.description || 'No description available'}
            </p>
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <MapPin size={14} />
              {dept.location || 'Main Office'}
            </div>
          </div>
        ))}
      </div>

      {departments.length === 0 && (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <Building size={48} />
            </div>
            <h3 className="empty-state-title">No departments found</h3>
            <p className="empty-state-description">There are no departments configured in the system yet.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Departments;