import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import dealApi from '../../api/dealApi';
import { PlusIcon, EyeIcon, PencilIcon, TrashIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const DealList = () => {
  const { user } = useContext(AuthContext);
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [stats, setStats] = useState({
    totalValue: 0,
    wonValue: 0,
    pipelineValue: 0
  });

  // Deal stages with colors
  const dealStages = [
    { value: 'PROSPECTING', label: 'Prospecting', color: 'blue', order: 1 },
    { value: 'QUALIFICATION', label: 'Qualification', color: 'cyan', order: 2 },
    { value: 'NEEDS_ANALYSIS', label: 'Needs Analysis', color: 'indigo', order: 3 },
    { value: 'PROPOSAL', label: 'Proposal', color: 'purple', order: 4 },
    { value: 'NEGOTIATION', label: 'Negotiation', color: 'orange', order: 5 },
    { value: 'CLOSING', label: 'Closing', color: 'pink', order: 6 },
    { value: 'WON', label: 'Won', color: 'green', order: 7 },
    { value: 'LOST', label: 'Lost', color: 'red', order: 8 }
  ];

  useEffect(() => {
    fetchDeals();
  }, []);

  const fetchDeals = async () => {
    try {
      const response = await dealApi.getAll();
      setDeals(response.data);
      calculateStats(response.data);
    } catch (error) {
      console.error('Error fetching deals:', error);
      // toast.error('Failed to load deals');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (dealsData) => {
    const totalValue = dealsData.reduce((sum, deal) => sum + deal.amount, 0);
    const wonValue = dealsData
      .filter(deal => deal.stage === 'WON')
      .reduce((sum, deal) => sum + deal.amount, 0);
    const pipelineValue = dealsData
      .filter(deal => deal.stage !== 'WON' && deal.stage !== 'LOST')
      .reduce((sum, deal) => sum + deal.amount, 0);
    
    setStats({ totalValue, wonValue, pipelineValue });
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete deal "${name}"? This action cannot be undone.`)) {
      try {
        await dealApi.delete(id);
        toast.success('Deal deleted successfully');
        fetchDeals();
      } catch (error) {
        console.error('Error deleting deal:', error);
        toast.error('Failed to delete deal');
      }
    }
  };

  const handleStageUpdate = async (id, newStage) => {
    try {
      await dealApi.updateStage(id, newStage);
      toast.success(`Deal stage updated to ${newStage}`);
      fetchDeals();
    } catch (error) {
      console.error('Error updating deal stage:', error);
      toast.error('Failed to update deal stage');
    }
  };

  const getStageDetails = (stage) => {
    return dealStages.find(s => s.value === stage) || dealStages[0];
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredDeals = deals.filter(deal => {
    const matchesSearch = deal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deal.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         deal.leadName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = !stageFilter || deal.stage === stageFilter;
    return matchesSearch && matchesStage;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Deals</h1>
          <p className="mt-2 text-sm text-gray-700">
            Manage and track your sales pipeline
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            to="/deals/new"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
            Add Deal
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-blue-100 rounded-lg p-3">
              <CurrencyDollarIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Pipeline Value</p>
              <p className="text-2xl font-semibold text-gray-900">{formatCurrency(stats.totalValue)}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-green-100 rounded-lg p-3">
              <CurrencyDollarIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Won Deals Value</p>
              <p className="text-2xl font-semibold text-gray-900">{formatCurrency(stats.wonValue)}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-yellow-100 rounded-lg p-3">
              <CurrencyDollarIcon className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Pipeline</p>
              <p className="text-2xl font-semibold text-gray-900">{formatCurrency(stats.pipelineValue)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search deals by name, customer, or lead..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field"
          />
        </div>
        
        <div className="sm:w-64">
          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="input-field"
          >
            <option value="">All Stages</option>
            {dealStages.map(stage => (
              <option key={stage.value} value={stage.value}>{stage.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Deals Table */}
      <div className="flex flex-col">
        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                      Deal Name
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      Customer
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      Amount
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      Stage
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      Expected Close
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                      Owner
                    </th>
                    <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {filteredDeals.map((deal) => {
                    const stageDetails = getStageDetails(deal.stage);
                    return (
                      <tr key={deal.id} className="hover:bg-gray-50">
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                          {deal.name}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {deal.customerName || 'N/A'}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm font-medium text-gray-900">
                          {formatCurrency(deal.amount)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                          <div className="relative">
                            <select
                              value={deal.stage}
                              onChange={(e) => handleStageUpdate(deal.id, e.target.value)}
                              className={`text-sm rounded-full px-3 py-1 font-medium border-0 focus:ring-2 focus:ring-offset-2 bg-${stageDetails.color}-100 text-${stageDetails.color}-800`}
                            >
                              {dealStages.map(stage => (
                                <option key={stage.value} value={stage.value}>
                                  {stage.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {formatDate(deal.expectedCloseDate)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {deal.ownerName || 'Unassigned'}
                        </td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                          <Link
                            to={`/deals/${deal.id}`}
                            className="text-blue-600 hover:text-blue-900 mr-3"
                          >
                            <EyeIcon className="h-5 w-5 inline" />
                          </Link>
                          <Link
                            to={`/deals/edit/${deal.id}`}
                            className="text-green-600 hover:text-green-900 mr-3"
                          >
                            <PencilIcon className="h-5 w-5 inline" />
                          </Link>
                          {(user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_MANAGER') && (
                            <button
                              onClick={() => handleDelete(deal.id, deal.name)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <TrashIcon className="h-5 w-5 inline" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              
              {filteredDeals.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">No deals found</p>
                  <Link
                    to="/deals/new"
                    className="inline-flex items-center text-blue-600 hover:text-blue-500 mt-2"
                  >
                    <PlusIcon className="h-5 w-5 mr-1" />
                    Create your first deal
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline View Toggle (Optional) */}
      <div className="mt-8">
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Pipeline Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
            {dealStages.map(stage => {
              const stageDeals = deals.filter(d => d.stage === stage.value);
              const stageValue = stageDeals.reduce((sum, d) => sum + d.amount, 0);
              const dealCount = stageDeals.length;
              
              if (dealCount === 0 && stage.value !== 'WON' && stage.value !== 'LOST') return null;
              
              return (
                <div key={stage.value} className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className={`text-xs font-medium text-${stage.color}-600`}>{stage.label}</p>
                  <p className="text-lg font-bold text-gray-900">{dealCount}</p>
                  <p className="text-xs text-gray-500">{formatCurrency(stageValue)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DealList;