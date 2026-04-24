import axiosInstance from './axiosConfig';

const userApi = {
  getAll: async () => {
    try {
      // Try primary endpoint first
      return await axiosInstance.get('/users');
    } catch (error) {
      // Fallback to staff endpoint
      if (error.response?.status === 404) {
        return await axiosInstance.get('/users/staff');
      }
      throw error;
    }
  },
  
  getById: (id) => {
    return axiosInstance.get(`/users/${id}`);
  },
  
  create: (userData) => {
    return axiosInstance.post('/users', userData);
  },
  
  update: (id, userData) => {
    return axiosInstance.put(`/users/${id}`, userData);
  },
  
  delete: (id) => {
    return axiosInstance.delete(`/users/${id}`);
  },

  getStaff: () => {
    return axiosInstance.get('/users/staff');
  },

  getSalesReps: () => {
    return axiosInstance.get('/users/sales-representatives');
  },
};

export default userApi;
