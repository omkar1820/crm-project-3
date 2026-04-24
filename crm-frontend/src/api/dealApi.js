import axiosInstance from './axiosConfig';

const dealApi = {
  getAll: () => {
    return axiosInstance.get('/deals');
  },
  
  getById: (id) => {
    return axiosInstance.get(`/deals/${id}`);
  },
  
  create: (dealData) => {
    return axiosInstance.post('/deals', dealData);
  },
  
  update: (id, dealData) => {
    return axiosInstance.put(`/deals/${id}`, dealData);
  },
  
  delete: (id) => {
    return axiosInstance.delete(`/deals/${id}`);
  },
  
  getByStage: (stage) => {
    return axiosInstance.get(`/deals/stage/${stage}`);
  },
  
  updateStage: (id, stage) => {
    return axiosInstance.patch(`/deals/${id}/stage`, stage, {
      headers: { 'Content-Type': 'application/json' }
    });
  },
  
  getByOwner: (ownerId) => {
    return axiosInstance.get(`/deals/owner/${ownerId}`);
  },
};

export default dealApi;