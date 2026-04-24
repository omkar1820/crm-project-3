import axiosInstance from './axiosConfig';

const customerApi = {
  getAll: () => {
    return axiosInstance.get('/customers');
  },
  
  getById: (id) => {
    return axiosInstance.get(`/customers/${id}`);
  },
  
  create: (customerData) => {
    return axiosInstance.post('/customers', customerData);
  },
  
  update: (id, customerData) => {
    return axiosInstance.put(`/customers/${id}`, customerData);
  },
  
  delete: (id) => {
    return axiosInstance.delete(`/customers/${id}`);
  },
  
  getByAssignedUser: (userId) => {
    return axiosInstance.get(`/customers/assigned/${userId}`);
  },
};

export default customerApi;