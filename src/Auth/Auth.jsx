import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import Login from './login/Login';
import { AuthContext } from '../context/AuthContext';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  const { login, signup } = useContext(AuthContext);

  const handleLogin = (email, password, role = 'admin') => {
    try {
      if (!email || !password) {
        alert('Please fill in all fields');
        return;
      }
      const user = login(email, password, role);
      if (user) {
        navigate('/dashboard');
      } else {
        // Log debug info for troubleshooting
        console.log('Login failed. Email:', email, 'Role:', role);
        console.log('Available users:', JSON.stringify(JSON.parse(localStorage.getItem('users') || '[]'), null, 2));
        alert('Invalid email or password for selected role. Default admin: royal@gmail.com / 123456');
      }
    } catch (error) {
      alert('Login failed. Please try again.');
      console.error('Login error:', error);
    }
  };

  const handleSignup = (name, email, password, role = 'admin') => {
    try {
      if (!name || !email || !password) {
        alert('Please fill in all fields');
        return;
      }
      const created = signup(email, name, password, role);
      if (created) {
        navigate('/dashboard');
      } else {
        alert('An account with that email and role already exists');
      }
    } catch (error) {
      alert('Signup failed. Please try again.');
      console.error('Signup error:', error);
    }
  };

  return (
    <Container fluid className="p-0">
      <Login onLogin={handleLogin} />
    </Container>
  );
};

export default Auth;
