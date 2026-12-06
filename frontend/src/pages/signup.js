
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { handleError, handleSuccess } from '../utils';
import apiBase from '../api';

function Signup() {
  const [signupInfo, setSignupInfo] = useState({
    username: '',
    email: '',
    password: ''
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSignupInfo({
      ...signupInfo,
      [name]: value
    });
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    const { username, email, password } = signupInfo;

    if (!username || !email || !password) {
      return handleError('Please fill all fields');
    }

    try {
      const url = `${apiBase}/auth/signup`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(signupInfo)
      });

      const result = await response.json();

      const { success, message, error } = result;

      if (success) {
        handleSuccess(message || 'Signup successful!');

        setSignupInfo({
          username: '',
          email: '',
          password: ''
        });

        setTimeout(() => {
          navigate('/login', { replace: true });
        }, 1500);

      } else {
        const details = error?.details?.[0]?.message;

        handleError(details || message || 'Signup failed');
      }

      console.log(result);

    } catch (error) {
      handleError('Signup failed. Please try again.');
    }
  };

  return (
    <div className="container">
      <h1>Create an account</h1>
      <p className="page-intro">Sign up to get started.</p>

      <form onSubmit={handleSignup}>
        <div className="form-field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            placeholder="johndoe"
            value={signupInfo.username}
            onChange={handleChange}
          />
        </div>
        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="johndoe@example.com"
            value={signupInfo.email}
            onChange={handleChange}
          />
        </div>
        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Enter your password"
            value={signupInfo.password}
            onChange={handleChange}
          />
        </div>
        <button className="primary-button" type="submit">Sign up</button>
      </form>

      <p className="auth-link">
        Already have an account?{' '}
        <Link to="/login">Log in</Link>
      </p>

      <ToastContainer />
    </div>
  );
}

export default Signup;
