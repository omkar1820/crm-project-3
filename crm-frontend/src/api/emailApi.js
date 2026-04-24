import axiosInstance from './axiosConfig';

const emailApi = {
  sendGeneric: (emailData) => {
    return axiosInstance.post('/email/send', emailData);
  },
  
  sendWelcome: (email, name) => {
    return axiosInstance.post('/email/send-welcome', { email, name });
  },
  
  sendOTP: (email, otp) => {
    return axiosInstance.post('/email/send-otp', { email, otp });
  },
  
  sendDeal: (email, dealName, stage) => {
    return axiosInstance.post('/email/send-deal', { email, dealName, stage });
  },
};

export default emailApi;