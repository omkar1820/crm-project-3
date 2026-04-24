import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import dealApi from '../../api/dealApi';
import customerApi from '../../api/customerApi';
import emailApi from '../../api/emailApi';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  UserIcon,
  BuildingOfficeIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EnvelopeIcon,
  PhoneIcon
} from '@heroicons/react/24/outline';

const DealDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStage, setUpdatingStage] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [relatedDeals, setRelatedDeals] = useState([]);

  // Deal stages with colors and icons
  const dealStages = [
    { value: 'PROSPECTING', label: 'Prospecting', color: 'blue', icon: ChartBarIcon, order: 1 },
    { value: 'QUALIFICATION', label: 'Qualification', color: 'cyan', icon: ClockIcon, order: 2 },
    { value: 'NEEDS_ANALYSIS', label: 'Needs Analysis', color: 'indigo', icon: DocumentTextIcon, order: 3 },
    { value: 'PROPOSAL', label: 'Proposal', color: 'purple', icon: DocumentTextIcon, order: 4 },
    { value: 'NEGOTIATION', label: 'Negotiation', color: 'orange', icon: ChartBarIcon, order: 5 },
    { value: 'CLOSING', label: 'Closing', color: 'pink', icon: CheckCircleIcon, order: 6 },
    { value: 'WON', label: 'Won', color: 'green', icon: CheckCircleIcon, order: 7 },
    { value: 'LOST', label: 'Lost', color: 'red', icon: XCircleIcon, order: 8 }
  ];

  useEffect(() => {
    fetchDealDetails();
  }, [id]);

  const fetchDealDetails = async () => {
    try {
      const response = await dealApi.getById(id);
      setDeal(response.data);
      
      // Fetch related deals for the same customer
      if (response.data.customerId) {
        const allDeals = await dealApi.getAll();
        const customerDeals = allDeals.data.filter(
          d => d.customerId === response.data.customerId && d.id !== parseInt(id)
        );
        setRelatedDeals(customerDeals);
      }
    } catch (error) {
      console.error('Error fetching deal details:', error);
      toast.error('Failed to load deal details');
      navigate('/deals');
    } finally {
      setLoading(false);
    }
  };

  const handleStageUpdate = async (newStage) => {
    if (!window.confirm(`Change deal stage to ${newStage}?`)) return;
    
    setUpdatingStage(true);
    try {
      const response = await dealApi.updateStage(id, newStage);
      setDeal(response.data);
      toast.success(`Deal stage updated to ${newStage}`);
      
      // Send email notification for stage change (optional)
      if (newStage === 'WON') {
        await emailApi.sendDeal(deal.ownerEmail || 'owner@example.com', deal.name, newStage);
      }
    } catch (error) {
      console.error('Error updating stage:', error);
      toast.error('Failed to update deal stage');
    } finally {
      setUpdatingStage(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete deal "${deal?.name}"? This action cannot be undone.`)) {
      setLoading(true);
      try {
        await dealApi.delete(id);
        toast.success('Deal deleted successfully!');
        navigate('/deals');
      } catch (error) {
        console.error('Error deleting deal:', error);
        toast.error('Failed to delete deal');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSendEmail = async () => {
    setSendingEmail(true);
    try {
      await emailApi.sendGeneric({
        to: deal.customerEmail || 'customer@example.com',
        subject: `Update on ${deal.name}`,
        body: `<h2>Deal Update: ${deal.name}</h2>
               <p>Current Stage: ${deal.stage}</p>
               <p>Amount: ${formatCurrency(deal.amount)}</p>
               <p>Expected Close Date: ${formatDate(deal.expectedCloseDate)}</p>
               <br/>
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
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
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

  const getStageDetails = (stage) => {
    return dealStages.find(s => s.value === stage) || dealStages[0];
  };

  const calculateProgress = () => {
    const currentStage = dealStages.find(s => s.value === deal?.stage);
    if (!currentStage) return 0;
    // Calculate percentage based on stage order (excluding Won/Lost)
    const maxOrder = 6; // Closing is order 6
    return (currentStage.order / maxOrder) * 100;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-gray-500 text-lg">Deal not found</p>
          <Link to="/deals" className="text-blue-600 hover:text-blue-500 mt-2 inline-block">
            Back to Deals
          </Link>
        </div>
      </div>
    );
  }

  const stageDetails = getStageDetails(deal.stage);
  const StageIcon = stageDetails.icon;
  const isEditable = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_MANAGER' || user?.id === deal.ownerId;
  const progress = calculateProgress();

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <Link to="/deals" className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500 mb-4">
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back to Deals
        </Link>
        
        <div className="sm:flex sm:items-center sm:justify-between">
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-semibold text-gray-900">{deal.name}</h1>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${stageDetails.color}-100 text-${stageDetails.color}-800`}>
              <StageIcon className="h-3 w-3 mr-1" />
              {stageDetails.label}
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
                  to={`/deals/edit/${deal.id}`}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <PencilIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" />
                  Edit
                </Link>
                
                {(user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_MANAGER') && (
                  <button
                    onClick={handleDelete}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    <TrashIcon className="-ml-1 mr-2 h-5 w-5" />
                    Delete
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {deal.stage !== 'WON' && deal.stage !== 'LOST' && (
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Deal Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 rounded-full h-2 transition-all duration-500"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Deal Details */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <CurrencyDollarIcon className="h-5 w-5 mr-2 text-gray-500" />
              Deal Details
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Deal Amount</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(deal.amount)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Expected Close Date</p>
                  <p className="text-sm text-gray-900 flex items-center mt-1">
                    <CalendarIcon className="h-4 w-4 mr-1 text-gray-400" />
                    {formatDate(deal.expectedCloseDate)}
                  </p>
                </div>
              </div>
              
              {deal.actualCloseDate && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Actual Close Date</p>
                  <p className="text-sm text-gray-900">{formatDate(deal.actualCloseDate)}</p>
                </div>
              )}
              
              {deal.description && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Description</p>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{deal.description}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Customer Information */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <BuildingOfficeIcon className="h-5 w-5 mr-2 text-gray-500" />
              Customer Information
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-500">Customer Name</p>
                <Link to={`/customers/${deal.customerId}`} className="text-sm text-blue-600 hover:text-blue-500">
                  {deal.customerName || 'N/A'}
                </Link>
              </div>
              
              {deal.leadName && (
                <div>
                  <p className="text-sm font-medium text-gray-500">Source Lead</p>
                  <Link to={`/leads/${deal.leadId}`} className="text-sm text-blue-600 hover:text-blue-500">
                    {deal.leadName}
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Related Deals */}
          {relatedDeals.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Other Deals with this Customer</h2>
              <div className="space-y-3">
                {relatedDeals.map(relatedDeal => {
                  const relatedStage = getStageDetails(relatedDeal.stage);
                  const RelatedIcon = relatedStage.icon;
                  return (
                    <Link
                      key={relatedDeal.id}
                      to={`/deals/${relatedDeal.id}`}
                      className="block p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{relatedDeal.name}</p>
                          <p className="text-xs text-gray-500">{formatCurrency(relatedDeal.amount)}</p>
                        </div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-${relatedStage.color}-100 text-${relatedStage.color}-800`}>
                          <RelatedIcon className="h-3 w-3 mr-1" />
                          {relatedStage.label}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Information */}
        <div className="space-y-6">
          {/* Stage Update Card */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Update Stage</h2>
            <div className="space-y-2">
              {dealStages.map(stage => {
                const Icon = stage.icon;
                const isCurrent = deal.stage === stage.value;
                const isDisabled = (deal.stage === 'WON' || deal.stage === 'LOST') && stage.value !== deal.stage;
                
                return (
                  <button
                    key={stage.value}
                    onClick={() => handleStageUpdate(stage.value)}
                    disabled={updatingStage || isCurrent || isDisabled}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center space-x-3 transition-colors duration-200 ${
                      isCurrent
                        ? `bg-${stage.color}-100 text-${stage.color}-800 cursor-default`
                        : `hover:bg-gray-50 text-gray-700`
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <Icon className={`h-5 w-5 ${isCurrent ? `text-${stage.color}-600` : 'text-gray-400'}`} />
                    <span className="text-sm font-medium">{stage.label}</span>
                    {isCurrent && (
                      <span className="ml-auto text-xs">Current</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Summary Card */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-gray-500">Deal ID</span>
                <span className="text-sm font-medium text-gray-900">#{deal.id}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-gray-500">Owner</span>
                <span className="text-sm text-gray-900 flex items-center">
                  <UserIcon className="h-4 w-4 mr-1 text-gray-400" />
                  {deal.ownerName || 'Unassigned'}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-gray-500">Created</span>
                <span className="text-sm text-gray-900">{formatDateTime(deal.createdAt)}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-gray-500">Last Updated</span>
                <span className="text-sm text-gray-900">{formatDateTime(deal.updatedAt)}</span>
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
                Send Update Email
              </button>
              {deal.customerId && (
                <Link
                  to={`/customers/${deal.customerId}`}
                  className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  <BuildingOfficeIcon className="h-4 w-4 mr-2" />
                  View Customer
                </Link>
              )}
              <Link
                to={`/deals/edit/${deal.id}`}
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit Deal
              </Link>
            </div>
          </div>

          {/* Stage Tips */}
          <div className="card bg-blue-50 border-blue-200">
            <h3 className="text-sm font-semibold text-blue-900 mb-2">Stage Tips</h3>
            <p className="text-xs text-blue-800">
              {stageDetails.description || 
                `The deal is currently in the ${stageDetails.label} stage. ` +
                `Update the stage as you progress through the sales pipeline.`
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DealDetails;