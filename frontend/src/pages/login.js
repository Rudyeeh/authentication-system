
import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { handleError, handleSuccess } from '../utils';
import apiBase from '../api';
import GoogleSignIn from '../GoogleSignIn';

function Login({ setIsLoggedIn }) {
  const [loginInfo, setLoginInfo] = useState({
    identifier: '',
    password: ''
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setLoginInfo({
      ...loginInfo,
      [name]: value
    });
  };

  const signIn = useCallback(async (method, payload) => {
    try {
      const response = await fetch(
        `${apiBase}/auth/${method}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        }
      );

      const result = await response.json();

      const { success, message, jwtToken, name, error } = result;

      if (success && jwtToken) {
        localStorage.setItem('token', jwtToken);
        localStorage.setItem('loggedInUser', name);

        setIsLoggedIn(true);

        handleSuccess(message || 'Login successful');

        setTimeout(() => {
          navigate('/home', { replace: true });
        }, 1000);

      } else {
        const details = error?.details?.[0]?.message;

        handleError(details || message || 'Login failed');
      }

    } catch (error) {
      handleError('Login failed. Please try again.');
    }
  }, [navigate, setIsLoggedIn]);

  const googleSignIn = useCallback(credential => signIn('google', { credential }), [signIn]);
  const handleLogin = event => {
    event.preventDefault();
    signIn('login', loginInfo);
  };

  return (
    <div className="container">
      <h1>Welcome back</h1>
      <p className="page-intro">Log in to access your account.</p>

      <form onSubmit={handleLogin}>
        <div className="form-field">
          <label htmlFor="identifier">Username or email</label>
          <input
            id="identifier"
            name="identifier"
            type="text"
            autoComplete="username"
            placeholder="Enter username or email"
            value={loginInfo.identifier}
            required
            onChange={handleChange}
          />
        </div>
        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={loginInfo.password}
            required
            onChange={handleChange}
          />
        </div>
        <button className="primary-button" type="submit">Log in</button>
      </form>
      <GoogleSignIn onCredential={googleSignIn} />

      <p className="auth-link">
        Don't have an account?{' '}
        <Link to="/signup">Sign up</Link>
      </p>

      <ToastContainer />
    </div>
  );
}

export default Login;
