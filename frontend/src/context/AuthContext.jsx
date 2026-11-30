import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api.js';

var AuthContext = createContext(null);

function AuthProvider({ children }) {
  var [user, setUser] = useState(null);
  var [token, setToken] = useState(localStorage.getItem('token'));
  var [loading, setLoading] = useState(true);

  useEffect(function () {
    if (token) {
      api.get('/auth/me')
        .then(function (res) {
          setUser(res.data.user);
        })
        .catch(function () {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
        })
        .finally(function () {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [token]);

  function login(email, password) {
    return api.post('/auth/login', { email: email, password: password })
      .then(function (res) {
        var newToken = res.data.token;
        localStorage.setItem('token', newToken);
        setToken(newToken);
        return api.get('/auth/me');
      })
      .then(function (res) {
        var userData = res.data.user;
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        return userData;
      });
  }

  function register(name, email, password) {
    return api.post('/auth/register', {
      name: name,
      email: email,
      password: password
    });
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }

  var value = {
    user: user,
    token: token,
    loading: loading,
    login: login,
    register: register,
    logout: logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  var context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}

export { AuthContext, AuthProvider, useAuth };
