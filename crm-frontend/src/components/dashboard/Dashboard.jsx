import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import customerApi from '../../api/customerApi';
import leadApi from '../../api/leadApi';
import dealApi from '../../api/dealApi';
import StatsCard from './StatsCard';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { UsersIcon, UserGroupIcon, CurrencyDollarIcon, ChartBarIcon } from '@heroicons/react/24/outline';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalLeads: 0,
    totalDeals: 0,
    totalRevenue: 0
  });
  const [leadStatusData, setLeadStatusData] = useState({});
  const [dealStageData, setDealStageData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [customersRes, leadsRes, dealsRes] = await Promise.all([
        customerApi.getAll(),
        leadApi.getAll(),
        dealApi.getAll()
      ]);

      const customers = customersRes.data;
      const leads = leadsRes.data;
      const deals = dealsRes.data;

      // Calculate stats
      setStats({
        totalCustomers: customers.length,
        totalLeads: leads.length,
        totalDeals: deals.length,
        totalRevenue: deals.reduce((sum, deal) => deal.stage === 'WON' ? sum + deal.amount : sum, 0)
      });

      // Lead status distribution
      const leadStatusCount = {};
      leads.forEach(lead => {
        leadStatusCount[lead.status] = (leadStatusCount[lead.status] || 0) + 1;
      });
      setLeadStatusData(leadStatusCount);

      // Deal stage distribution
      const dealStageCount = {};
      deals.forEach(deal => {
        dealStageCount[deal.stage] = (dealStageCount[deal.stage] || 0) + 1;
      });
      setDealStageData(dealStageCount);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const pieChartData = {
    labels: Object.keys(leadStatusData),
    datasets: [
      {
        data: Object.values(leadStatusData),
        backgroundColor: [
          '#3B82F6',
          '#10B981',
          '#F59E0B',
          '#8B5CF6',
          '#EC4899',
          '#F97316',
          '#22C55E'
        ],
        borderWidth: 0,
      },
    ],
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#334155',
          boxWidth: 12,
          padding: 16,
        },
      },
      title: {
        display: false,
      },
    },
  };

  const barChartData = {
    labels: Object.keys(dealStageData),
    datasets: [
      {
        label: 'Number of Deals',
        data: Object.values(dealStageData),
        backgroundColor: 'rgba(59,130,246,0.55)',
        borderColor: 'rgba(37,99,235,1)',
        borderWidth: 2,
        borderRadius: 8,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#334155',
        },
      },
      title: {
        display: true,
        text: 'Deals by Stage',
        font: {
          size: 16,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#475569',
        },
        grid: {
          display: false,
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
          color: '#475569',
        },
        grid: {
          color: 'rgba(148,163,184,0.2)',
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-full px-3 py-6 sm:px-4 sm:py-8 md:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Header Section */}
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl md:text-4xl">Dashboard</h1>
            <p className="mt-1 sm:mt-2 text-sm sm:text-base md:text-lg text-slate-600">
              Welcome back, <span className="font-semibold text-slate-800">{user?.firstName} {user?.lastName}</span>
            </p>
          </div>

          {/* Stats Cards - Responsive Grid */}
          <div className="mb-6 sm:mb-8 grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200/60 bg-white p-4 sm:p-6 shadow-md transition-all duration-300 hover:shadow-xl hover:border-slate-300">
              <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="relative">
                <p className="text-xs sm:text-sm font-medium uppercase tracking-wider text-slate-500">Customers</p>
                <p className="mt-2 sm:mt-3 text-2xl sm:text-3xl font-bold text-slate-900">{stats.totalCustomers}</p>
                <p className="mt-1 sm:mt-2 text-xs text-slate-400">Total in system</p>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl border border-emerald-200/60 bg-gradient-to-br from-emerald-50 to-white p-4 sm:p-6 shadow-md transition-all duration-300 hover:shadow-xl hover:border-emerald-300">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-100 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-50" />
              <div className="relative">
                <p className="text-xs sm:text-sm font-medium uppercase tracking-wider text-emerald-700">Leads</p>
                <p className="mt-2 sm:mt-3 text-2xl sm:text-3xl font-bold text-emerald-900">{stats.totalLeads}</p>
                <p className="mt-1 sm:mt-2 text-xs text-emerald-600">Active leads</p>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl border border-blue-200/60 bg-gradient-to-br from-blue-50 to-white p-4 sm:p-6 shadow-md transition-all duration-300 hover:shadow-xl hover:border-blue-300">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-50" />
              <div className="relative">
                <p className="text-xs sm:text-sm font-medium uppercase tracking-wider text-blue-700">Deals</p>
                <p className="mt-2 sm:mt-3 text-2xl sm:text-3xl font-bold text-blue-900">{stats.totalDeals}</p>
                <p className="mt-1 sm:mt-2 text-xs text-blue-600">Pipeline deals</p>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl border border-amber-200/60 bg-gradient-to-br from-amber-50 to-white p-4 sm:p-6 shadow-md transition-all duration-300 hover:shadow-xl hover:border-amber-300">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-100 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-50" />
              <div className="relative">
                <p className="text-xs sm:text-sm font-medium uppercase tracking-wider text-amber-700">Revenue</p>
                <p className="mt-2 sm:mt-3 text-2xl sm:text-3xl font-bold text-amber-900">${stats.totalRevenue.toLocaleString()}</p>
                <p className="mt-1 sm:mt-2 text-xs text-amber-600">Won deals</p>
              </div>
            </div>
          </div>

          {/* Charts and Content Grid - Full Responsive */}
          <div className="grid gap-6 sm:gap-8 grid-cols-1 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6 sm:space-y-8">
              {/* Lead Status Chart */}
              <div className="overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200/60 bg-white shadow-md">
                <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-4 sm:px-6 py-4 sm:py-5">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">Lead Status Distribution</h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600">Overview of lead funnel health</p>
                </div>
                <div className="p-4 sm:p-6">
                  <div className="h-64 sm:h-80">
                    {Object.keys(leadStatusData).length > 0 ? (
                      <Pie data={pieChartData} options={pieChartOptions} />
                    ) : (
                      <div className="flex h-full items-center justify-center rounded-lg sm:rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 text-slate-500">
                        <div className="text-center px-4">
                          <p className="text-base sm:text-lg font-medium">No data yet</p>
                          <p className="mt-1 text-xs sm:text-sm">Create leads to see the distribution</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200/60 bg-white shadow-md">
                <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-4 sm:px-6 py-4 sm:py-5">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">Recent Activity</h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600">Your latest CRM actions</p>
                </div>
                <div className="p-4 sm:p-6">
                  <div className="space-y-3 sm:space-y-4 text-slate-600">
                    <div className="flex gap-3 sm:gap-4 rounded-lg bg-slate-50 p-3 sm:p-4">
                      <div className="h-8 sm:h-10 w-8 sm:w-10 flex-shrink-0 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm sm:text-base font-medium text-slate-900">No activities yet</p>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1">Activities will appear here as you manage your CRM</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar - Responsive */}
            <div className="space-y-6 sm:space-y-8">
              {/* Deal Stage Chart */}
              <div className="overflow-hidden rounded-xl sm:rounded-2xl border border-slate-200/60 bg-white shadow-md">
                <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-4 sm:px-6 py-4 sm:py-5">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">Deal Stages</h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600">Pipeline overview</p>
                </div>
                <div className="p-4 sm:p-6">
                  <div className="h-64 sm:h-80">
                    {Object.keys(dealStageData).length > 0 ? (
                      <Bar options={barChartOptions} data={barChartData} />
                    ) : (
                      <div className="flex h-full items-center justify-center rounded-lg sm:rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 text-slate-500">
                        <div className="text-center px-4">
                          <p className="text-base sm:text-lg font-medium">No deals yet</p>
                          <p className="mt-1 text-xs sm:text-sm">Create deals to see stages</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 px-0">Quick Metrics</h3>
                <div className="rounded-xl sm:rounded-2xl border border-slate-200/60 bg-gradient-to-br from-white to-slate-50 p-4 sm:p-5 shadow-md">
                  <p className="text-xs sm:text-sm text-slate-600">Average Deal Value</p>
                  <p className="mt-2 text-xl sm:text-2xl font-bold text-slate-900">$0</p>
                </div>
                <div className="rounded-xl sm:rounded-2xl border border-slate-200/60 bg-gradient-to-br from-white to-slate-50 p-4 sm:p-5 shadow-md">
                  <p className="text-xs sm:text-sm text-slate-600">Open Opportunities</p>
                  <p className="mt-2 text-xl sm:text-2xl font-bold text-slate-900">{stats.totalDeals}</p>
                </div>
                <div className="rounded-xl sm:rounded-2xl border border-slate-200/60 bg-gradient-to-br from-white to-slate-50 p-4 sm:p-5 shadow-md">
                  <p className="text-xs sm:text-sm text-slate-600">Total Revenue</p>
                  <p className="mt-2 text-xl sm:text-2xl font-bold text-emerald-600">${stats.totalRevenue.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
