import axiosInstance from './axiosConfig';

const reportsApi = {
  // Dashboard Reports
  getDashboardSummary: () => {
    return axiosInstance.get('/reports/dashboard/summary');
  },

  getRecentActivities: (limit = 10) => {
    return axiosInstance.get(`/reports/dashboard/recent-activities?limit=${limit}`);
  },

  // Sales Reports
  getSalesPipeline: () => {
    return axiosInstance.get('/reports/sales/pipeline');
  },

  getSalesByRep: () => {
    return axiosInstance.get('/reports/sales/by-rep');
  },

  getSalesPerformance: (startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return axiosInstance.get(`/reports/sales/performance?${params.toString()}`);
  },

  getMonthlySales: (months = 12) => {
    return axiosInstance.get(`/reports/sales/monthly?months=${months}`);
  },

  getSalesForecast: () => {
    return axiosInstance.get('/reports/sales/forecast');
  },

  // Lead Reports
  getLeadSummary: () => {
    return axiosInstance.get('/reports/leads/summary');
  },

  getLeadsBySource: () => {
    return axiosInstance.get('/reports/leads/by-source');
  },

  getLeadConversionRate: () => {
    return axiosInstance.get('/reports/leads/conversion-rate');
  },

  getLeadFunnel: () => {
    return axiosInstance.get('/reports/leads/funnel');
  },

  getLeadAging: () => {
    return axiosInstance.get('/reports/leads/aging');
  },

  getPendingFollowUps: (userId) => {
    const params = userId ? `?userId=${userId}` : '';
    return axiosInstance.get(`/reports/leads/follow-up${params}`);
  },

  // Deal Reports
  getDealSummary: () => {
    return axiosInstance.get('/reports/deals/summary');
  },

  getDealsByStage: () => {
    return axiosInstance.get('/reports/deals/by-stage');
  },

  getDealsRevenue: (startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return axiosInstance.get(`/reports/deals/revenue?${params.toString()}`);
  },

  getDealsWinLoss: (startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return axiosInstance.get(`/reports/deals/win-loss?${params.toString()}`);
  },

  getDealsAverageCycle: () => {
    return axiosInstance.get('/reports/deals/average-cycle');
  },

  getTopCustomers: (limit = 10) => {
    return axiosInstance.get(`/reports/deals/top-customers?limit=${limit}`);
  },

  // Customer Reports
  getCustomerSummary: () => {
    return axiosInstance.get('/reports/customers/summary');
  },

  getCustomersByRegion: () => {
    return axiosInstance.get('/reports/customers/by-region');
  },

  getCustomerLifetimeValue: () => {
    return axiosInstance.get('/reports/customers/lifetime-value');
  },

  getCustomerRetention: () => {
    return axiosInstance.get('/reports/customers/retention');
  },

  // Performance Reports
  getTeamPerformance: (startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return axiosInstance.get(`/reports/performance/team?${params.toString()}`);
  },

  getUserPerformance: (userId, startDate, endDate) => {
    if (!userId) {
      throw new Error('User ID is required for user performance report');
    }
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return axiosInstance.get(`/reports/performance/user/${userId}?${params.toString()}`);
  },

  getKPIDashboard: () => {
    return axiosInstance.get('/reports/performance/kpi');
  },
};

export default reportsApi;