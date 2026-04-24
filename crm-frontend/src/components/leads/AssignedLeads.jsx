import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import leadApi from '../../api/leadApi';
import LeadStatusBadge from './LeadStatusBadge';
import { ArrowLeftIcon, ArrowPathIcon, EyeIcon, PencilIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const AssignedLeads = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const leadStatuses = [
    { value: 'NEW', label: 'New', color: 'blue' },
    { value: 'CONTACTED', label: 'Contacted', color: 'yellow' },
    { value: 'QUALIFIED', label: 'Qualified', color: 'green' },
    { value: 'PROPOSAL_SENT', label: 'Proposal Sent', color: 'purple' },
    { value: 'NEGOTIATION', label: 'Negotiation', color: 'orange' },
    { value: 'WON', label: 'Won', color: 'emerald' },
    { value: 'LOST', label: 'Lost', color: 'red' }
  ];

  useEffect(() => {
    fetchAssignedLeads();
  }, [user?.id]);

  const fetchAssignedLeads = async () => {
    if (!user?.id) return;

    setLoading(true);
    try {
      const response = await leadApi.getByAssignedUser(user.id);
      setLeads(response.data || []);
    } catch (error) {
      console.error('Error fetching assigned leads:', error);
      // toast.error('Failed to fetch assigned leads');
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const statusObj = leadStatuses.find(s => s.value === status);
    return statusObj?.color || 'gray';
  };

  const filteredLeads = filter === 'ALL' 
    ? leads 
    : leads.filter(lead => lead.status === filter);

  const getStatusStats = () => {
    return leadStatuses.map(status => ({
      ...status,
      count: leads.filter(l => l.status === status.value).length
    }));
  };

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
          <Link to="/leads" className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500 mb-2">
            <ArrowLeftIcon className="h-4 w-4 mr-1" />
            Back to All Leads
          </Link>
          <h1 className="text-2xl font-semibold text-gray-900">
            My Assigned Leads
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Viewing {filteredLeads.length} lead{filteredLeads.length !== 1 ? 's' : ''} assigned to you
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={fetchAssignedLeads}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <ArrowPathIcon className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Status Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 mb-6">
        <button
          onClick={() => setFilter('ALL')}
          className={`p-2 rounded-lg text-center text-xs font-medium transition-colors ${
            filter === 'ALL'
              ? 'bg-blue-100 text-blue-900'
              : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
          }`}
        >
          <p className="text-lg font-bold">{leads.length}</p>
          <p>All</p>
        </button>
        {getStatusStats().map(status => (
          <button
            key={status.value}
            onClick={() => setFilter(status.value)}
            className={`p-2 rounded-lg text-center text-xs font-medium transition-colors ${
              filter === status.value
                ? `bg-${status.color}-100 text-${status.color}-900`
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <p className="text-lg font-bold">{status.count}</p>
            <p>{status.label}</p>
          </button>
        ))}
      </div>

      {/* Leads List */}
      {filteredLeads.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <p className="text-gray-500 text-sm">
            {filter === 'ALL'
              ? 'No leads assigned to you yet'
              : `No leads with status "${leadStatuses.find(s => s.value === filter)?.label}"`}
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Lead Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Source
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Follow-up
                  </th>
                  <th className="relative px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLeads.map((lead, index) => (
                  <tr key={lead.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm font-medium text-gray-900">{lead.name}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm text-gray-600">{lead.company}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm text-gray-600">{lead.email}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {lead.source}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <LeadStatusBadge status={lead.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {lead.followUpDate
                        ? new Date(lead.followUpDate).toLocaleDateString()
                        : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => navigate(`/leads/${lead.id}`)}
                          className="text-blue-600 hover:text-blue-900 transition-colors"
                          title="View lead"
                        >
                          <EyeIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => navigate(`/leads/edit/${lead.id}`)}
                          className="text-yellow-600 hover:text-yellow-900 transition-colors"
                          title="Edit lead"
                        >
                          <PencilIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
          <p className="text-sm text-blue-700">Total Assigned Leads</p>
          <p className="text-3xl font-bold text-blue-900">{leads.length}</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
          <p className="text-sm text-green-700">Qualified/Won</p>
          <p className="text-3xl font-bold text-green-900">
            {leads.filter(l => l.status === 'QUALIFIED' || l.status === 'WON').length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border border-orange-200">
          <p className="text-sm text-orange-700">New/Contacted</p>
          <p className="text-3xl font-bold text-orange-900">
            {leads.filter(l => l.status === 'NEW' || l.status === 'CONTACTED').length}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AssignedLeads;
