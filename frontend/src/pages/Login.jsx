import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Mail, Lock, Clock, Calendar, Users } from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // SVG Icons for the login page (small size - w-8 h-8)
  const AttendanceIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
      <path d="M12.75 12.75a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM7.5 15.75a.75.75 0 100-1.5.75.75 0 000 1.5zM8.25 17.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM9.75 15.75a.75.75 0 100-1.5.75.75 0 000 1.5zM10.5 17.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM12 15.75a.75.75 0 100-1.5.75.75 0 000 1.5zM12.75 17.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM14.25 15.75a.75.75 0 100-1.5.75.75 0 000 1.5zM15 17.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM16.5 15.75a.75.75 0 100-1.5.75.75 0 000 1.5zM15 12.75a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM16.5 13.5a.75.75 0 100-1.5.75.75 0 000 1.5z" />
      <path fillRule="evenodd" d="M6.75 2.25A.75.75 0 017.5 3v1.5h9V3A.75.75 0 0118 3v1.5h.75a3 3 0 013 3v11.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V7.5a3 3 0 013-3H6V3a.75.75 0 01.75-.75zm13.5 9a1.5 1.5 0 00-1.5-1.5H5.25a1.5 1.5 0 00-1.5 1.5v7.5a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5v-7.5z" clipRule="evenodd" />
    </svg>
  );

  const TeamIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
      <path d="M4.5 6.375a4.125 4.125 0 118.25 0 4.125 4.125 0 01-8.25 0zM14.25 8.625a3.375 3.375 0 116.75 0 3.375 3.375 0 01-6.75 0zM1.5 19.125a7.125 7.125 0 0114.25 0v.003l-.001.119a.75.75 0 01-.363.63 13.067 13.067 0 01-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 01-.364-.63l-.001-.122zM17.25 19.128l-.001.144a2.25 2.25 0 01-.233.96 10.088 10.088 0 005.06-1.01.75.75 0 00.42-.643 4.875 4.875 0 00-6.957-4.611 8.586 8.586 0 011.71 5.157v.003z" />
    </svg>
  );

  const TimeTrackingIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
      <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clipRule="evenodd" />
    </svg>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Side - Illustration */}
        <div className="hidden lg:flex flex-col justify-center items-center p-6 bg-white rounded-2xl shadow-xl">
          <div className="w-full max-w-md">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <AttendanceIcon />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-3">Employee Attendance System</h2>
              <p className="text-gray-600 text-sm mb-6">Streamline your workforce management with our comprehensive attendance tracking solution.</p>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-2 mx-auto">
                  <TimeTrackingIcon />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">Time Tracking</h3>
                <p className="text-xs text-gray-600">Accurate records</p>
              </div>
              
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-2 mx-auto">
                  <Calendar size={20} />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">Leave Management</h3>
                <p className="text-xs text-gray-600">Easy requests</p>
              </div>
              
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mb-2 mx-auto">
                  <TeamIcon />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">Team Insights</h3>
                <p className="text-xs text-gray-600">Analytics</p>
              </div>
            </div>
            
            <div className="mt-6 p-3 bg-blue-50 rounded-lg">
              <blockquote className="text-center">
                <p className="text-sm italic text-gray-700">"Transformed how we manage our workforce. Accurate and easy to use."</p>
                <cite className="mt-1 block text-xs text-gray-600">— HR Manager</cite>
              </blockquote>
            </div>
          </div>
        </div>
        
        {/* Right Side - Login Form */}
        <div className="flex items-center justify-center">
          <div className="w-full max-w-md">
            <div className="text-center mb-6 lg:hidden">
              <div className="mx-auto bg-white rounded-full p-2 w-16 h-16 flex items-center justify-center shadow-lg mb-3">
                <div className="bg-blue-600 rounded-full p-2">
                  <LogIn className="text-white" size={24} />
                </div>
              </div>
              <h1 className="text-xl font-bold text-gray-900 mb-1">Employee Attendance</h1>
              <p className="text-gray-600 text-sm">Sign in to your account</p>
            </div>
            
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              {error && (
                <div className="alert alert-error mb-4">
                  <div className="alert-content">
                    <div className="alert-message text-sm">{error}</div>
                  </div>
                </div>
              )}
              
              <form onSubmit={handleSubmit}>
                <div className="form-group mb-4">
                  <label className="form-label flex items-center gap-2 text-sm">
                    <Mail size={16} />
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    className="form-input text-sm"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <div className="form-group mb-4">
                  <label className="form-label flex items-center gap-2 text-sm">
                    <Lock size={16} />
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    className="form-input text-sm"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
                
                <button
                  type="submit"
                  className="btn btn-primary w-full"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm">Signing in...</span>
                    </div>
                  ) : (
                    <span className="text-sm">Sign In</span>
                  )}
                </button>
              </form>
              
              <div className="mt-4 text-center">
                <p className="text-gray-600 text-xs">
                  Demo Credentials:<br />
                  <span className="font-medium">Admin:</span> admin@company.com / password123<br />
                  <span className="font-medium">Manager:</span> manager@company.com / password123<br />
                  <span className="font-medium">Employee:</span> employee@company.com / password123
                </p>
              </div>
            </div>
            
            <div className="text-center mt-6 text-gray-600 text-xs">
              <p>© 2025 Employee Attendance System. All rights reserved.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;