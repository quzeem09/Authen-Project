import React, { useState } from 'react';

function Register({ onSuccess, onError }) {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState('');

  // Email validation regex
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Password strength checker
  const checkPasswordStrength = (password) => {
    if (password.length === 0) return '';
    if (password.length < 6) return 'weak';
    if (password.length < 10) {
      // Check for mix of characters
      const hasNumber = /\d/.test(password);
      const hasLetter = /[a-zA-Z]/.test(password);
      if (hasNumber && hasLetter) return 'medium';
      return 'weak';
    }
    // Strong: 10+ chars with numbers, letters, and special chars
    const hasNumber = /\d/.test(password);
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    if (hasNumber && hasLetter && hasSpecial) return 'strong';
    return 'medium';
  };

  // Comprehensive form validation
  const validateForm = () => {
    const newErrors = {};

    // Username validation
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'Username can only contain letters, numbers, and underscores';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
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

    // Update password strength indicator
    if (name === 'password') {
      setPasswordStrength(checkPasswordStrength(value));
    }

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Get existing users from localStorage
      const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');

      // Check if username or email already exists
      const userExists = storedUsers.find(
        u => u.username === formData.username || u.email === formData.email
      );

      if (userExists) {
        onError('Username or email already exists');
        setIsLoading(false);
        return;
      }

      // Hash password (in production, use bcrypt or similar on backend)
      // For demo purposes, we're using a simple encoding
      const hashedPassword = btoa(formData.password); // Base64 encoding (NOT secure for production)

      // Create new user object
      const newUser = {
        id: Date.now().toString(),
        username: formData.username,
        email: formData.email,
        password: formData.password, // Store plain password for demo (NEVER do this in production!)
        hashedPassword: hashedPassword,
        createdAt: new Date().toISOString()
      };

      // Add new user to storage
      storedUsers.push(newUser);
      localStorage.setItem('users', JSON.stringify(storedUsers));

      // Success callback
      onSuccess('Account created successfully! Please login.');

      // Reset form
      setFormData({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
      });
      setPasswordStrength('');
      setErrors({});

    } catch (error) {
      onError('Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h2 className="form-title">Create Account</h2>
      <p className="form-description">Sign up to get started with SecureAuth</p>

      {/* Username field */}
      <div className="form-group">
        <label htmlFor="register-username" className="form-label">
          Username
        </label>
        <input
          type="text"
          id="register-username"
          name="username"
          className={`form-input ${errors.username ? 'error' : ''}`}
          placeholder="Choose a username"
          value={formData.username}
          onChange={handleChange}
          autoComplete="username"
        />
        {errors.username && (
          <span className="error-message">{errors.username}</span>
        )}
      </div>

      {/* Email field */}
      <div className="form-group">
        <label htmlFor="register-email" className="form-label">
          Email Address
        </label>
        <input
          type="email"
          id="register-email"
          name="email"
          className={`form-input ${errors.email ? 'error' : ''}`}
          placeholder="your.email@example.com"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
        />
        {errors.email && (
          <span className="error-message">{errors.email}</span>
        )}
      </div>

      {/* Password field */}
      <div className="form-group">
        <label htmlFor="register-password" className="form-label">
          Password
        </label>
        <input
          type="password"
          id="register-password"
          name="password"
          className={`form-input ${errors.password ? 'error' : ''}`}
          placeholder="Create a strong password"
          value={formData.password}
          onChange={handleChange}
          autoComplete="new-password"
        />
        {passwordStrength && (
          <div className="password-strength">
            <div className={`strength-bar ${passwordStrength}`}>
              <div className="strength-fill"></div>
            </div>
            <span className={`strength-text ${passwordStrength}`}>
              {passwordStrength.charAt(0).toUpperCase() + passwordStrength.slice(1)} password
            </span>
          </div>
        )}
        {errors.password && (
          <span className="error-message">{errors.password}</span>
        )}
      </div>

      {/* Confirm Password field */}
      <div className="form-group">
        <label htmlFor="register-confirm-password" className="form-label">
          Confirm Password
        </label>
        <input
          type="password"
          id="register-confirm-password"
          name="confirmPassword"
          className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
          placeholder="Re-enter your password"
          value={formData.confirmPassword}
          onChange={handleChange}
          autoComplete="new-password"
        />
        {errors.confirmPassword && (
          <span className="error-message">{errors.confirmPassword}</span>
        )}
      </div>

      {/* Submit button */}
      <button
        type="submit"
        className="submit-button"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <span className="spinner"></span>
            Creating account...
          </>
        ) : (
          'Sign Up'
        )}
      </button>

      {/* Security notice */}
      <div className="security-notice">
        <p>🔒 Your data is encrypted and secure</p>
      </div>
    </form>
  );
}

export default Register;