import axiosInstance from './axiosConfig';

const leadApi = {
  getAll: () => {
    return axiosInstance.get('/leads');
  },
  
  getById: (id) => {
    return axiosInstance.get(`/leads/${id}`);
  },
  
  create: (leadData) => {
    return axiosInstance.post('/leads', leadData);
  },
  
  update: (id, leadData) => {
    return axiosInstance.put(`/leads/${id}`, leadData);
  },
  
  delete: (id) => {
    return axiosInstance.delete(`/leads/${id}`);
  },
  
  getByStatus: (status) => {
    return axiosInstance.get(`/leads/status/${status}`);
  },
  
  updateStatus: (id, status) => {
    return axiosInstance.patch(`/leads/${id}/status`, status, {
      headers: { 'Content-Type': 'application/json' }
    });
  },
  
  getByAssignedUser: (userId) => {
    return axiosInstance.get(`/leads/assigned/${userId}`);
  },
};

export default leadApi;