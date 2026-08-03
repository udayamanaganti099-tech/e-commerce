import React, { createContext, useContext, useState, useEffect } from 'react';
import { getToken, getUser, setAuth as saveAuth, clearAuth as removeAuth, loginUser, registerUser } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getUser());
  const [token, setToken] = useState(getToken());

  const login = async (username, password) => {
    const data = await loginUser(username, password);
    saveAuth(data.token, data.username);
    setToken(data.token);
    setUser(data.username);
    return data;
  };

  const register = async (username, email, password) => {
    const data = await registerUser(username, email, password);
    saveAuth(data.token, data.username);
    setToken(data.token);
    setUser(data.username);
    return data;
  };

  const logout = () => {
    removeAuth();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
