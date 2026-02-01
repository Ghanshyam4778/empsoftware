import React, { createContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export { AuthContext };

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [users, setUsers] = useState([]);

  // Load user from localStorage on mount
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('user');
      const savedUsers = localStorage.getItem('users');
      
      let usersList = [];
      if (savedUsers) {
        usersList = JSON.parse(savedUsers);
      }

      // Initialize default admin account if no users exist
      // This ensures the default admin is always available even on fresh Netlify deploys
      if (usersList.length === 0) {
        const defaultAdmin = {
          id: Date.now(),
          email: 'royal@gmail.com',
          name: 'Admin',
          password: '123456',
          role: 'admin',
          signupTime: new Date().toISOString(),
        };
        usersList.push(defaultAdmin);
        localStorage.setItem('users', JSON.stringify(usersList));
        console.log('Initialized default admin account');
      }

      setUsers(usersList);

      if (savedUser) {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Periodically check and restore defaults if localStorage is cleared
  useEffect(() => {
    const interval = setInterval(() => {
      try {
        const savedUsers = localStorage.getItem('users');
        if (!savedUsers || JSON.parse(savedUsers).length === 0) {
          const defaultAdmin = {
            id: Date.now(),
            email: 'royal@gmail.com',
            name: 'Admin',
            password: '123456',
            role: 'admin',
            signupTime: new Date().toISOString(),
          };
          localStorage.setItem('users', JSON.stringify([defaultAdmin]));
          setUsers([defaultAdmin]);
          console.log('Restored default admin account (localStorage was cleared)');
        }
      } catch (e) {
        console.error('Error checking/restoring defaults:', e);
      }
    }, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, []);

  // Attempt to authenticate an existing user. Returns userData on success, null on failure.
  const login = (email, password, role = 'admin') => {
    try {
      const found = users.find((u) => u.email === email && u.role === role);
      if (!found) return null;
      if (found.password !== password) return null;
      const userData = {
        id: found.id,
        email: found.email,
        name: found.name,
        role: found.role,
        loginTime: new Date().toISOString(),
      };
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('user', JSON.stringify(userData));
      try {
        window.dispatchEvent(new CustomEvent('app:addNotification', {
          detail: {
            title: 'Login Successful',
            body: `Welcome back, ${userData.name}!`,
            type: 'success'
          }
        }));
      } catch (e) {
        console.error('Failed to dispatch notification', e);
      }
      return userData;
    } catch (error) {
      console.error('Login error:', error);
      return null;
    }
  };

  // Register a new user. Returns userData on success, null if email already exists.
  const signup = (email, name, password, role = 'admin') => {
    try {
      // Prevent duplicate emails for same role
      const existing = users.find((u) => u.email === email && u.role === role);
      if (existing) return null;
      const newUser = {
        id: Date.now(),
        email,
        name,
        password,
        role,
        signupTime: new Date().toISOString(),
      };
      const updated = [...users, newUser];
      setUsers(updated);
      localStorage.setItem('users', JSON.stringify(updated));

      const userData = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        signupTime: newUser.signupTime,
      };
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('user', JSON.stringify(userData));

      try {
        window.dispatchEvent(new CustomEvent('app:addNotification', {
          detail: {
            title: 'Account Created',
            body: `Welcome ${name}! Your account has been created.`,
            type: 'success'
          }
        }));
      } catch (e) {
        console.error('Failed to dispatch notification', e);
      }

      return userData;
    } catch (error) {
      console.error('Signup error:', error);
      return null;
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('user');

    // Dispatch notification
    try {
      window.dispatchEvent(new CustomEvent('app:addNotification', {
        detail: {
          title: 'Logged Out',
          body: 'You have been logged out successfully.',
          type: 'info'
        }
      }));
    } catch (e) {
      console.error('Failed to dispatch notification', e);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
