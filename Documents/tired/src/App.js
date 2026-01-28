// COMMENT: suggest to learn typescript for typesafety and more
import React, { useState } from 'react';
import './App.css';
import Register from './register';

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // COMMENT: suggest to use proper npm packages that already handle validation logic - https://react-hook-form.com/docs
  // Input validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  // Handle login submission
  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setMessage({ text: '', type: '' });

    try {
      // Simulate API call - Replace with actual authentication endpoint
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Get stored users from localStorage
      const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');

      // COMMENT: password should be encrypted so comparison should be between encrypted passwords 
      // Find user with matching credentials
      const user = storedUsers.find(
        u => u.username === formData.username && u.password === formData.password
      );

      if (user) {
        // Store authentication token (in production, use JWT)
        localStorage.setItem('authToken', btoa(formData.username + ':' + Date.now()));
        localStorage.setItem('currentUser', formData.username);
        
        // Show the message
setMessage({ 
  text: 'Login successful! Redirecting...', 
  type: 'success' 
});

// Clear it after 3 seconds
setTimeout(() => {
  setMessage({ text: '', type: '' });
}, 3000);
      } else {
        setMessage({ 
          text: 'Invalid username or password', 
          type: 'error' 
        });
      }
    } catch (error) {
      setMessage({ 
        text: 'An error occurred. Please try again.', 
        type: 'error' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    setFormData({ username: '', password: '' });
    setMessage({ text: 'Logged out successfully', type: 'success' });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  // Check if user is logged in
  const isAuthenticated = () => {
    return localStorage.getItem('authToken') !== null;
  };

  // Switch between login and signup
  const toggleForm = () => {
      // COMMENT: do you really need this. Ideally, sign up/login is controlled be `isAuthenticated`
    setIsLogin(!isLogin);
    setFormData({ username: '', password: '' });
    setErrors({});
    setMessage({ text: '', type: '' });
  };

  return (
    <div className="app-container">
      {/* Background effects */}
      <div className="background-overlay"></div>
      <div className="floating-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      {/* Message notification */}
      {message.text && (
        <div className={`notification ${message.type}`}>
          {message.text}
        </div>
      )}

      {/* Main content */}
      <div className="auth-wrapper">
        {/* App header */}
        <div className="app-header">
          <h1 className="app-title">Authentication</h1>
          {/* <p className="app-subtitle">Your trusted authentication platform</p> */}
        </div>

        {/* Authentication card */}
        <div className="auth-card">
          {/* Tab navigation */}
          <div className="tab-navigation">
            <button
              className={`tab-button ${isLogin ? 'active' : ''}`}
              onClick={toggleForm}
              disabled={isLogin}
            >
              Login
            </button>
            <button
              className={`tab-button ${!isLogin ? 'active' : ''}`}
              onClick={toggleForm}
              disabled={!isLogin}
            >
              Sign Up
            </button>
          </div>

          {/* Render login or signup form */}
          {isLogin ? (
            <form className="auth-form" onSubmit={handleLogin}>
              <h2 className="form-title">Welcome Back</h2>
              <p className="form-description">Enter your credentials to access your account</p>

              <div className="form-group">
                <label htmlFor="username" className="form-label">
                  Username
                </label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  className={`form-input ${errors.username ? 'error' : ''}`}
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                  autoComplete="username"
                />
                {errors.username && (
                  <span className="error-message">{errors.username}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />
                {errors.password && (
                  <span className="error-message">{errors.password}</span>
                )}
              </div>

              <button
                type="submit"
                className="submit-button"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="spinner"></span>
                    Logging in...
                  </>
                ) : (
                  'Login'
                )}
              </button>

              <div className="form-footer">
                <p>Don't have an account? <button type="button" className="link-button" onClick={toggleForm}>Sign up</button></p>
              </div>
            </form>
          ) : (
            <Register 
              onSuccess={(msg) => {
                setMessage({ text: msg, type: 'success' });
                setTimeout(() => {
                  setIsLogin(true);
                  setMessage({ text: '', type: '' });
                }, 2000);
              }}
              onError={(msg) => setMessage({ text: msg, type: 'error' })}
            />
          )}
        </div>

        {/* Logged in user display */}
        {isAuthenticated() && (
          <div className="user-info">
            <p>Logged in as: <strong>{localStorage.getItem('currentUser')}</strong></p>
            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
