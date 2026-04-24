import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  ArrowDownTrayIcon,
  DocumentArrowDownIcon,
  ChartBarIcon,
  UsersIcon,
  CurrencyDollarIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline';

import reportsApi from '../../api/reportsApi';
import customerApi from '../../api/customerApi';
import leadApi from '../../api/leadApi';
import dealApi from '../../api/dealApi';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Reports = () => {
  const [reportData, setReportData] = useState({
    // Dashboard summary
    dashboardSummary: null,
    recentActivities: [],

    // Sales reports
    salesPipeline: null,
    salesByRep: [],
    salesPerformance: null,
    monthlySales: [],
    salesForecast: null,

    // Lead reports
    leadSummary: null,
    leadsBySource: [],
    leadConversionRate: null,
    leadFunnel: [],
    leadAging: [],

    // Deal reports
    dealSummary: null,
    dealsByStage: [],
    dealsRevenue: null,
    dealsWinLoss: null,
    dealsAverageCycle: null,
    topCustomers: [],

    // Customer reports
    customerSummary: null,
    customersByRegion: [],
    customerLifetimeValue: null,
    customerRetention: null,

    // Performance reports
    teamPerformance: null,
    kpiDashboard: null,

    // Full data for exports
    customers: [],
    leads: [],
    deals: [],
  });

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchReportData();
  }, []);

  const safeFetch = async (apiCall, defaultValue = null) => {
    try {
      const response = await apiCall;
      return response.data;
    } catch (error) {
      console.warn('API call failed:', error);
      return defaultValue;
    }
  };

  const fetchReportData = async () => {
    try {
      setLoading(true);

      const [
        dashboardSummary,
        recentActivities,
        salesPipeline,
        salesByRep,
        salesPerformance,
        monthlySales,
        salesForecast,
        leadSummary,
        leadsBySource,
        leadConversionRate,
        leadFunnel,
        leadAging,
        dealSummary,
        dealsByStage,
        dealsRevenue,
        dealsWinLoss,
        dealsAverageCycle,
        topCustomers,
        customerSummary,
        customersByRegion,
        customerLifetimeValue,
        customerRetention,
        teamPerformance,
        kpiDashboard,
        customers,
        leads,
        deals,
      ] = await Promise.all([
        safeFetch(reportsApi.getDashboardSummary()),
        safeFetch(reportsApi.getRecentActivities(10), []),
        safeFetch(reportsApi.getSalesPipeline()),
        safeFetch(reportsApi.getSalesByRep(), []),
        safeFetch(reportsApi.getSalesPerformance(), null),
        safeFetch(reportsApi.getMonthlySales(6), []),
        safeFetch(reportsApi.getSalesForecast()),
        safeFetch(reportsApi.getLeadSummary()),
        safeFetch(reportsApi.getLeadsBySource(), []),
        safeFetch(reportsApi.getLeadConversionRate()),
        safeFetch(reportsApi.getLeadFunnel(), []),
        safeFetch(reportsApi.getLeadAging(), []),
        safeFetch(reportsApi.getDealSummary()),
        safeFetch(reportsApi.getDealsByStage(), []),
        safeFetch(reportsApi.getDealsRevenue(), null),
        safeFetch(reportsApi.getDealsWinLoss(), null),
        safeFetch(reportsApi.getDealsAverageCycle()),
        safeFetch(reportsApi.getTopCustomers(10), []),
        safeFetch(reportsApi.getCustomerSummary()),
        safeFetch(reportsApi.getCustomersByRegion(), []),
        safeFetch(reportsApi.getCustomerLifetimeValue()),
        safeFetch(reportsApi.getCustomerRetention()),
        safeFetch(reportsApi.getTeamPerformance(), null),
        safeFetch(reportsApi.getKPIDashboard()),
        safeFetch(customerApi.getAll(), []),
        safeFetch(leadApi.getAll(), []),
        safeFetch(dealApi.getAll(), []),
      ]);

      setReportData({
        dashboardSummary,
        recentActivities,
        salesPipeline,
        salesByRep,
        salesPerformance,
        monthlySales,
        salesForecast,
        leadSummary,
        leadsBySource,
        leadConversionRate,
        leadFunnel,
        leadAging,
        dealSummary,
        dealsByStage,
        dealsRevenue,
        dealsWinLoss,
        dealsAverageCycle,
        topCustomers,
        customerSummary,
        customersByRegion,
        customerLifetimeValue,
        customerRetention,
        teamPerformance,
        kpiDashboard,
        customers,
        leads,
        deals,
      });
    } catch (error) {
      console.error('Error fetching report data:', error);
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  // Chart Data
  const leadFunnelData = {
    labels: reportData.leadFunnel?.map(item => item.stage) || [],
    datasets: [{
      label: 'Leads',
      data: reportData.leadFunnel?.map(item => item.count) || [],
      backgroundColor: [
        '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'
      ],
      borderWidth: 1,
    }],
  };

  const salesPipelineData = {
    labels: reportData.salesPipeline?.dealsByStage ?
      Object.keys(reportData.salesPipeline.dealsByStage) : [],
    datasets: [{
      label: 'Deals by Stage',
      data: reportData.salesPipeline?.dealsByStage ?
        Object.values(reportData.salesPipeline.dealsByStage).map(stage => stage.count) : [],
      backgroundColor: '#3B82F6',
      borderColor: '#2563EB',
      borderWidth: 1,
    }],
  };

  const monthlySalesData = {
    labels: reportData.monthlySales?.map(item =>
      new Date(item.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    ) || [],
    datasets: [{
      label: 'Monthly Revenue',
      data: reportData.monthlySales?.map(item => item.revenue) || [],
      borderColor: '#10B981',
      backgroundColor: 'rgba(16, 185, 129, 0.1)',
      tension: 0.4,
    }],
  };

  // Export Functions
  const exportToExcel = async () => {
    try {
      const XLSX = (await import('xlsx')).default;

      // Summary Sheet
      const summaryData = [{
        'Metric': 'Total Customers',
        'Value': reportData.dashboardSummary?.totalCustomers || 0,
      }, {
        'Metric': 'Total Leads',
        'Value': reportData.dashboardSummary?.totalLeads || 0,
      }, {
        'Metric': 'Total Deals',
        'Value': reportData.dashboardSummary?.totalDeals || 0,
      }, {
        'Metric': 'Total Revenue',
        'Value': `₹${(reportData.dashboardSummary?.totalRevenue || 0).toLocaleString()}`,
      }];

      const wsSummary = XLSX.utils.json_to_sheet(summaryData);

      // Customers Sheet
      const wsCustomers = XLSX.utils.json_to_sheet(
        reportData.customers.map(c => ({
          Name: c.name,
          Email: c.email,
          Phone: c.phone,
          Company: c.company,
          City: c.city,
        }))
      );

      // Leads Sheet
      const wsLeads = XLSX.utils.json_to_sheet(
        reportData.leads.map(l => ({
          Name: l.name,
          Email: l.email,
          Company: l.company,
          Status: l.status,
          Source: l.source,
        }))
      );

      // Deals Sheet
      const wsDeals = XLSX.utils.json_to_sheet(
        reportData.deals.map(d => ({
          Name: d.name,
          Customer: d.customerName,
          Amount: d.amount,
          Stage: d.stage,
          Owner: d.ownerName,
        }))
      );

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');
      XLSX.utils.book_append_sheet(wb, wsCustomers, 'Customers');
      XLSX.utils.book_append_sheet(wb, wsLeads, 'Leads');
      XLSX.utils.book_append_sheet(wb, wsDeals, 'Deals');

      XLSX.writeFile(wb, `CRM_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('Excel report exported successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      toast.error('Failed to export Excel report');
    }
  };

  const exportToPDF = async () => {
    try {
      const html2pdf = (await import('html2pdf.js')).default;

      const pdfContent = `
        <div style="padding: 40px; font-family: Arial, sans-serif;">
          <h1 style="text-align: center; color: #1F2937; margin-bottom: 30px;">
            CRM System Report
          </h1>
          <p style="text-align: center; margin-bottom: 30px; color: #6B7280;">
            Generated on: ${new Date().toLocaleString()}
          </p>

          <table style="width: 100%; border-collapse: collapse; margin-bottom: 40px;">
            <thead>
              <tr style="background-color: #3B82F6; color: white;">
                <th style="padding: 12px; border: 1px solid #E5E7EB; text-align: left;">Metric</th>
                <th style="padding: 12px; border: 1px solid #E5E7EB; text-align: right;">Value</th>
              </tr>
            </thead>
            <tbody>
              <tr style="background-color: #F3F4F6;">
                <td style="padding: 12px; border: 1px solid #E5E7EB;">Total Customers</td>
                <td style="padding: 12px; border: 1px solid #E5E7EB; text-align: right; font-weight: bold;">
                  ${reportData.dashboardSummary?.totalCustomers || 0}
                </td>
              </tr>
              <tr>
                <td style="padding: 12px; border: 1px solid #E5E7EB;">Total Leads</td>
                <td style="padding: 12px; border: 1px solid #E5E7EB; text-align: right; font-weight: bold;">
                  ${reportData.dashboardSummary?.totalLeads || 0}
                </td>
              </tr>
              <tr style="background-color: #F3F4F6;">
                <td style="padding: 12px; border: 1px solid #E5E7EB;">Total Deals</td>
                <td style="padding: 12px; border: 1px solid #E5E7EB; text-align: right; font-weight: bold;">
                  ${reportData.dashboardSummary?.totalDeals || 0}
                </td>
              </tr>
              <tr>
                <td style="padding: 12px; border: 1px solid #E5E7EB;">Total Revenue</td>
                <td style="padding: 12px; border: 1px solid #E5E7EB; text-align: right; font-weight: bold;">
                  ₹${(reportData.dashboardSummary?.totalRevenue || 0).toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      `;

      const element = document.createElement('div');
      element.innerHTML = pdfContent;

      const opt = {
        margin: 10,
        filename: `CRM_Report_${new Date().toISOString().split('T')[0]}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' },
      };

      html2pdf().set(opt).from(element).save();
      toast.success('PDF report exported successfully!');
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      toast.error('Failed to export PDF report');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'sales', name: 'Sales', icon: CurrencyDollarIcon },
    { id: 'leads', name: 'Leads', icon: ClipboardDocumentListIcon },
    { id: 'customers', name: 'Customers', icon: UsersIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
              <p className="mt-2 text-gray-600">Comprehensive insights into your CRM data</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={exportToExcel}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                Export Excel
              </button>
              <button
                onClick={exportToPDF}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                Export PDF
              </button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UsersIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Customers</p>
                <p className="text-2xl font-bold text-gray-900">
                  {reportData.dashboardSummary?.totalCustomers || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClipboardDocumentListIcon className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Leads</p>
                <p className="text-2xl font-bold text-gray-900">
                  {reportData.dashboardSummary?.totalLeads || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ChartBarIcon className="h-8 w-8 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Deals</p>
                <p className="text-2xl font-bold text-gray-900">
                  {reportData.dashboardSummary?.totalDeals || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CurrencyDollarIcon className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  ₹{(reportData.dashboardSummary?.totalRevenue || 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="h-5 w-5 inline mr-2" />
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {reportData.leadFunnel && reportData.leadFunnel.length > 0 && (
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Lead Funnel</h3>
                  <div className="h-64">
                    <Bar data={leadFunnelData} options={{ maintainAspectRatio: false }} />
                  </div>
                </div>
              )}

              {reportData.salesPipeline?.dealsByStage && (
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Sales Pipeline</h3>
                  <div className="h-64">
                    <Bar data={salesPipelineData} options={{ maintainAspectRatio: false }} />
                  </div>
                </div>
              )}
            </div>

            {/* Monthly Sales Chart */}
            {reportData.monthlySales && reportData.monthlySales.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Monthly Sales Trend</h3>
                <div className="h-64">
                  <Line data={monthlySalesData} options={{ maintainAspectRatio: false }} />
                </div>
              </div>
            )}

            {/* Recent Activities */}
            {reportData.recentActivities && reportData.recentActivities.length > 0 && (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">Recent Activities</h3>
                </div>
                <div className="divide-y divide-gray-200">
                  {reportData.recentActivities.slice(0, 5).map((activity, idx) => (
                    <div key={idx} className="px-6 py-4">
                      <p className="text-sm text-gray-900">{activity.description}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'sales' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reportData.salesByRep && reportData.salesByRep.length > 0 && (
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Sales by Representative</h3>
                  <div className="space-y-3">
                    {reportData.salesByRep.map((rep, idx) => (
                      <div key={idx} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{rep.name}</span>
                        <span className="font-medium">₹{rep.revenue?.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {reportData.dealsByStage && reportData.dealsByStage.length > 0 && (
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Deals by Stage</h3>
                  <div className="space-y-3">
                    {reportData.dealsByStage.map((stage, idx) => (
                      <div key={idx} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{stage.stage}</span>
                        <span className="font-medium">{stage.count} deals</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'leads' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reportData.leadsBySource && reportData.leadsBySource.length > 0 && (
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Leads by Source</h3>
                  <div className="space-y-3">
                    {reportData.leadsBySource.map((source, idx) => (
                      <div key={idx} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{source.source}</span>
                        <span className="font-medium">{source.count} leads</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {reportData.leadAging && reportData.leadAging.length > 0 && (
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Lead Aging</h3>
                  <div className="space-y-3">
                    {reportData.leadAging.map((age, idx) => (
                      <div key={idx} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{age.range}</span>
                        <span className="font-medium">{age.count} leads</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reportData.customersByRegion && reportData.customersByRegion.length > 0 && (
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Customers by Region</h3>
                  <div className="space-y-3">
                    {reportData.customersByRegion.map((region, idx) => (
                      <div key={idx} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{region.region}</span>
                        <span className="font-medium">{region.count} customers</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {reportData.topCustomers && reportData.topCustomers.length > 0 && (
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Top Customers</h3>
                  <div className="space-y-3">
                    {reportData.topCustomers.map((customer, idx) => (
                      <div key={idx} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{customer.name}</span>
                        <span className="font-medium">₹{customer.value?.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;