import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import leadApi from '../../api/leadApi';
import customerApi from '../../api/customerApi';
import emailApi from '../../api/emailApi';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  EnvelopeIcon,
  PhoneIcon,
  BuildingOfficeIcon,
  CalendarIcon,
  UserIcon,
  ChartBarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ChatBubbleLeftRightIcon,
  ArrowPathIcon,
  UserPlusIcon
} from '@heroicons/react/24/outline';

const LeadDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);

  // Lead status options with colors
  const leadStatuses = [
    { value: 'NEW', label: 'New', color: 'blue', icon: ClockIcon },
    { value: 'CONTACTED', label: 'Contacted', color: 'yellow', icon: ChatBubbleLeftRightIcon },
    { value: 'QUALIFIED', label: 'Qualified', color: 'green', icon: CheckCircleIcon },
    { value: 'PROPOSAL_SENT', label: 'Proposal Sent', color: 'purple', icon: EnvelopeIcon },
    { value: 'NEGOTIATION', label: 'Negotiation', color: 'orange', icon: ChartBarIcon },
    { value: 'WON', label: 'Won', color: 'emerald', icon: CheckCircleIcon },
    { value: 'LOST', label: 'Lost', color: 'red', icon: XCircleIcon }
  ];

  useEffect(() => {
    fetchLeadDetails();
  }, [id]);

  const fetchLeadDetails = async () => {
    try {
      const response = await leadApi.getById(id);
      setLead(response.data);
    } catch (error) {
      console.error('Error fetching lead details:', error);
      toast.error('Failed to load lead details');
      navigate('/leads');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!window.confirm(`Change lead status to ${newStatus}?`)) return;
    
    setUpdatingStatus(true);
    try {
      const response = await leadApi.updateStatus(id, newStatus);
      setLead(response.data);
      toast.success(`Lead status updated to ${newStatus}`);
      
      // Send email notification for status change (optional)
      if (newStatus === 'WON') {
        await emailApi.sendDeal(lead.email, lead.name, newStatus);
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update lead status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete lead "${lead?.name}"? This action cannot be undone.`)) {
      setLoading(true);
      try {
        await leadApi.delete(id);
        toast.success('Lead deleted successfully!');
        navigate('/leads');
      } catch (error) {
        console.error('Error deleting lead:', error);
        toast.error('Failed to delete lead');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleConvertToCustomer = async () => {
    try {
      // Check if customer already exists
      const customersResponse = await customerApi.getAll();
      const existingCustomer = customersResponse.data.find(
        c => c.email === lead.email || c.name === lead.name
      );
      
      if (existingCustomer) {
        toast.error('A customer with this email or name already exists!');
        return;
      }
      
      // Prepare customer data from lead
      const customerData = {
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        company: lead.company,
        address: '',
        city: '',
        state: '',
        pincode: '',
        gstNumber: '',
        assignedToId: lead.assignedToId || user?.id
      };
      
      await customerApi.create(customerData);
      toast.success('Lead converted to customer successfully!');
      
      // Update lead status to WON
      await leadApi.updateStatus(id, 'WON');
      setShowConvertModal(false);
      fetchLeadDetails();
      navigate('/customers');
    } catch (error) {
      console.error('Error converting lead:', error);
      toast.error('Failed to convert lead to customer');
    }
  };

  const handleSendEmail = async () => {
    setSendingEmail(true);
    try {
      await emailApi.sendGeneric({
        to: lead.email,
        subject: `Follow-up on ${lead.name}`,
        body: `<h2>Hello ${lead.name},</h2>
               <p>We hope you're doing well. This is a follow-up regarding your interest in our services.</p>
               <p>Best regards,<br/>CRM Team</p>`
      });
      toast.success('Email sent successfully!');
    } catch (error) {
      console.error('Error sending email:', error);
      toast.error('Failed to send email');
    } finally {
      setSendingEmail(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusDetails = (status) => {
    return leadStatuses.find(s => s.value === status) || leadStatuses[0];
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-gray-500 text-lg">Lead not found</p>
          <Link to="/leads" className="text-blue-600 hover:text-blue-500 mt-2 inline-block">
            Back to Leads
          </Link>
        </div>
      </div>
    );
  }

  const statusDetails = getStatusDetails(lead.status);
  const StatusIcon = statusDetails.icon;
  const isEditable = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_MANAGER' || user?.id === lead.assignedToId;

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <Link to="/leads" className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500 mb-4">
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back to Leads
        </Link>
        
        <div className="sm:flex sm:items-center sm:justify-between">
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-semibold text-gray-900">{lead.name}</h1>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${statusDetails.color}-100 text-${statusDetails.color}-800`}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {statusDetails.label}
            </span>
          </div>
          
          <div className="mt-4 sm:mt-0 flex space-x-3">
            <button
              onClick={handleSendEmail}
              disabled={sendingEmail}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <EnvelopeIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" />
              {sendingEmail ? 'Sending...' : 'Send Email'}
            </button>
            
            {isEditable && (
              <>
                <Link
                  to={`/leads/edit/${lead.id}`}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <PencilIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" />
                  Edit
                </Link>
                
                <button
                  onClick={handleDelete}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <TrashIcon className="-ml-1 mr-2 h-5 w-5" />
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact Information */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <EnvelopeIcon className="h-5 w-5 mr-2 text-gray-500" />
              Contact Information
            </h2>
            <div className="space-y-3">
              <div className="flex items-start">
                <EnvelopeIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Email Address</p>
                  <a href={`mailto:${lead.email}`} className="text-sm text-blue-600 hover:text-blue-500">
                    {lead.email}
                  </a>
                </div>
              </div>
              
              <div className="flex items-start">
                <PhoneIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Phone Number</p>
                  <a href={`tel:${lead.phone}`} className="text-sm text-gray-900">
                    {lead.phone}
                  </a>
                </div>
              </div>
              
              <div className="flex items-start">
                <BuildingOfficeIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Company</p>
                  <p className="text-sm text-gray-900">{lead.company}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Lead Details */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <ChartBarIcon className="h-5 w-5 mr-2 text-gray-500" />
              Lead Details
            </h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Lead Source</p>
                  <p className="text-sm text-gray-900">{lead.source || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Assigned To</p>
                  <p className="text-sm text-gray-900">{lead.assignedToName || 'Unassigned'}</p>
                </div>
              </div>
              
              {lead.followUpDate && (
                <div className="flex items-start">
                  <CalendarIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Follow-up Date</p>
                    <p className="text-sm text-gray-900">{formatDate(lead.followUpDate)}</p>
                  </div>
                </div>
              )}
              
              {lead.notes && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-500 mb-2">Notes</p>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{lead.notes}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Timeline/Activities (Placeholder) */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Activities</h2>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <UserIcon className="h-4 w-4 text-blue-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">Lead created</p>
                  <p className="text-xs text-gray-500">{formatDate(lead.createdAt)}</p>
                </div>
              </div>
              
              {lead.updatedAt !== lead.createdAt && (
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                      <ArrowPathIcon className="h-4 w-4 text-green-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">Lead last updated</p>
                    <p className="text-xs text-gray-500">{formatDate(lead.updatedAt)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Information */}
        <div className="space-y-6">
          {/* Status Update Card */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Update Status</h2>
            <div className="space-y-2">
              {leadStatuses.map(status => {
                const Icon = status.icon;
                const isCurrent = lead.status === status.value;
                return (
                  <button
                    key={status.value}
                    onClick={() => handleStatusUpdate(status.value)}
                    disabled={updatingStatus || lead.status === status.value}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center space-x-3 transition-colors duration-200 ${
                      isCurrent
                        ? `bg-${status.color}-100 text-${status.color}-800 cursor-default`
                        : `hover:bg-gray-50 text-gray-700`
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <Icon className={`h-5 w-5 ${isCurrent ? `text-${status.color}-600` : 'text-gray-400'}`} />
                    <span className="text-sm font-medium">{status.label}</span>
                    {isCurrent && (
                      <span className="ml-auto text-xs">Current</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Convert to Customer Card */}
          {(lead.status === 'QUALIFIED' || lead.status === 'WON') && (
            <div className="card bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
              <h2 className="text-lg font-semibold text-green-900 mb-2">Qualified Lead!</h2>
              <p className="text-sm text-green-700 mb-4">
                This lead is ready to be converted into a customer.
              </p>
              <button
                onClick={() => setShowConvertModal(true)}
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
              >
                <UserPlusIcon className="h-4 w-4 mr-2" />
                Convert to Customer
              </button>
            </div>
          )}

          {/* Summary Card */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-gray-500">Lead ID</span>
                <span className="text-sm font-medium text-gray-900">#{lead.id}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-gray-500">Created</span>
                <span className="text-sm text-gray-900">{formatDate(lead.createdAt)}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-gray-500">Last Updated</span>
                <span className="text-sm text-gray-900">{formatDate(lead.updatedAt)}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <button
                onClick={handleSendEmail}
                disabled={sendingEmail}
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <EnvelopeIcon className="h-4 w-4 mr-2" />
                Send Follow-up Email
              </button>
              <button
                onClick={() => window.location.href = `tel:${lead.phone}`}
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <PhoneIcon className="h-4 w-4 mr-2" />
                Call Lead
              </button>
              <Link
                to={`/leads/edit/${lead.id}`}
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit Lead
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Convert to Customer Modal */}
      {showConvertModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Convert to Customer</h3>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to convert "{lead.name}" to a customer? 
              This will create a new customer profile and mark this lead as "Won".
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
              <p className="text-xs text-yellow-800">
                <strong>Note:</strong> The lead's basic information will be copied to the customer profile.
                You can add more details later.
              </p>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowConvertModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConvertToCustomer}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
              >
                Convert to Customer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadDetails;