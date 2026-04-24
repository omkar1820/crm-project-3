import axiosInstance from './axiosConfig';

const authApi = {
  register: (userData) => {
    return axiosInstance.post('/auth/register', userData);
  },
  
  login: (credentials) => {
    return axiosInstance.post('/auth/login', credentials);
  },
  
  sendOTP: (email) => {
    return axiosInstance.post('/auth/send-otp', { email });
  },
  
  verifyOTP: (email, otp) => {
    return axiosInstance.post('/auth/verify-otp', { email, otp });
  },

  forgotPassword: (email) => {
    return axiosInstance.post('/auth/forgot-password', { email });
  },

  resetPassword: (email, otp, newPassword) => {
    return axiosInstance.post('/auth/reset-password', { email, otp, newPassword });
  },
  
  logout: () => {
    return axiosInstance.post('/auth/logout');
  },
};

export default authApi;