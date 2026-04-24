import React, { createContext, useState, useEffect } from 'react';
import authApi from '../api/authApi';
import toast from 'react-hot-toast';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('accessToken'));

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, [token]);

  const login = async (email, password) => {
    try {
      const response = await authApi.login({ email, password });
      const { token, ...userData } = response.data;
      
      localStorage.setItem('accessToken', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setToken(token);
      setUser(userData);
      toast.success('Login successful!');
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Login failed' };
    }
  };

  const register = async (userData) => {
    try {
      await authApi.register(userData);
      toast.success('Registration successful! Please login.');
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Registration failed' };
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
      toast.success('Logged out successfully');
    }
  };

  const verifyOTP = async (email, otp) => {
    try {
      const response = await authApi.verifyOTP(email, otp);
      toast.success('Email verified successfully!');
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Invalid or expired OTP';
      return { success: false, error: errorMessage };
    }
  };

  const sendOTP = async (email) => {
    try {
      const response = await authApi.sendOTP(email);
      toast.success('OTP sent successfully!');
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Failed to send OTP';
      return { success: false, error: errorMessage };
    }
  };

  const forgotPassword = async (email) => {
    try {
      const response = await authApi.forgotPassword(email);
      toast.success('Password reset OTP sent successfully!');
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Unable to send password reset OTP';
      return { success: false, error: errorMessage };
    }
  };

  const resetPassword = async (email, otp, newPassword) => {
    try {
      const response = await authApi.resetPassword(email, otp, newPassword);
      toast.success('Password reset successfully!');
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Unable to reset password';
      return { success: false, error: errorMessage };
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    verifyOTP,
    sendOTP,
    isAuthenticated: !!token,
    isAdmin: user?.role === 'ROLE_ADMIN',
    isManager: user?.role === 'ROLE_MANAGER',
    isSalesRep: user?.role === 'ROLE_SALES_REP',
    forgotPassword,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};