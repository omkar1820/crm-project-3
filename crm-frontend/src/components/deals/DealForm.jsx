import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import dealApi from '../../api/dealApi';
import customerApi from '../../api/customerApi';
import leadApi from '../../api/leadApi';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, CheckIcon, TrashIcon } from '@heroicons/react/24/outline';

const DealForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const isEditMode = !!id;
  
  // Get customerId from query params if creating from customer page
  const queryParams = new URLSearchParams(location.search);
  const preSelectedCustomerId = queryParams.get('customerId');
  const preSelectedLeadId = queryParams.get('leadId');
  
  const [formData, setFormData] = useState({
    name: '',
    customerId: preSelectedCustomerId || '',
    leadId: preSelectedLeadId || '',
    amount: '',
    stage: 'PROSPECTING',
    expectedCloseDate: '',
    description: '',
    ownerId: user?.id || ''
  });
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  const [errors, setErrors] = useState({});
  const [customers, setCustomers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);

  // Deal stages
  const dealStages = [
    { value: 'PROSPECTING', label: 'Prospecting', description: 'Initial contact and research' },
    { value: 'QUALIFICATION', label: 'Qualification', description: 'Determining if the lead is a good fit' },
    { value: 'NEEDS_ANALYSIS', label: 'Needs Analysis', description: 'Understanding customer requirements' },
    { value: 'PROPOSAL', label: 'Proposal', description: 'Sending formal proposal or quote' },
    { value: 'NEGOTIATION', label: 'Negotiation', description: 'Discussing terms and pricing' },
    { value: 'CLOSING', label: 'Closing', description: 'Finalizing the deal' },
    { value: 'WON', label: 'Won', description: 'Deal successfully closed' },
    { value: 'LOST', label: 'Lost', description: 'Deal lost to competitor or cancelled' }
  ];

  useEffect(() => {
    if (isEditMode) {
      fetchDeal();
    }
    fetchCustomers();
    fetchLeads();
    fetchUsers();
  }, [id]);

  const fetchDeal = async () => {
    try {
      const response = await dealApi.getById(id);
      const deal = response.data;
      setFormData({
        name: deal.name || '',
        customerId: deal.customerId || '',
        leadId: deal.leadId || '',
        amount: deal.amount || '',
        stage: deal.stage || 'PROSPECTING',
        expectedCloseDate: deal.expectedCloseDate || '',
        description: deal.description || '',
        ownerId: deal.ownerId || user?.id || ''
      });
    } catch (error) {
      console.error('Error fetching deal:', error);
      toast.error('Failed to fetch deal details');
      navigate('/deals');
    } finally {
      setFetching(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await customerApi.getAll();
      setCustomers(response.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const fetchLeads = async () => {
    try {
      const response = await leadApi.getAll();
      // Only show qualified leads that aren't already converted
      const qualifiedLeads = response.data.filter(lead => 
        lead.status === 'QUALIFIED' || lead.status === 'WON'
      );
      setLeads(qualifiedLeads);
    } catch (error) {
      console.error('Error fetching leads:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      // Mock users for demonstration
      setUsers([
        { id: 1, name: 'John Doe' },
        { id: 2, name: 'Jane Smith' },
        { id: 3, name: 'Mike Johnson' }
      ]);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Deal name is required';
    } else if (formData.name.length < 3) {
      newErrors.name = 'Deal name must be at least 3 characters';
    }
    
    if (!formData.customerId) {
      newErrors.customerId = 'Please select a customer';
    }
    
    if (!formData.amount) {
      newErrors.amount = 'Deal amount is required';
    } else if (isNaN(formData.amount) || formData.amount <= 0) {
      newErrors.amount = 'Please enter a valid positive amount';
    }
    
    if (!formData.stage) {
      newErrors.stage = 'Please select a stage';
    }
    
    if (!formData.expectedCloseDate) {
      newErrors.expectedCloseDate = 'Expected close date is required';
    } else {
      const selectedDate = new Date(formData.expectedCloseDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        newErrors.expectedCloseDate = 'Expected close date cannot be in the past';
      }
    }
    
    if (!formData.ownerId) {
      newErrors.ownerId = 'Please select an owner';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleAmountChange = (e) => {
    let value = e.target.value;
    value = value.replace(/[^0-9.]/g, '');
    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts.slice(1).join('');
    }
    setFormData(prev => ({
      ...prev,
      amount: value
    }));
    if (errors.amount) {
      setErrors(prev => ({ ...prev, amount: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      const firstError = document.querySelector('.error-message');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    
    setLoading(true);
    
    try {
      const submitData = {
        ...formData,
        amount: parseFloat(formData.amount)
      };
      
      if (isEditMode) {
        await dealApi.update(id, submitData);
        toast.success('Deal updated successfully!');
      } else {
        await dealApi.create(submitData);
        toast.success('Deal created successfully!');
      }
      
      navigate('/deals');
    } catch (error) {
      console.error('Error saving deal:', error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        toast.error('Failed to save deal');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete deal "${formData.name}"? This action cannot be undone.`)) {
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

  const getStageDescription = (stage) => {
    const stageObj = dealStages.find(s => s.value === stage);
    return stageObj?.description || '';
  };

  if (fetching) {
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
          <Link to="/deals" className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500 mb-2">
            <ArrowLeftIcon className="h-4 w-4 mr-1" />
            Back to Deals
          </Link>
          <h1 className="text-2xl font-semibold text-gray-900">
            {isEditMode ? 'Edit Deal' : 'Create New Deal'}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {isEditMode ? 'Update deal information' : 'Add a new deal to your sales pipeline'}
          </p>
        </div>
        
        {isEditMode && (user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_MANAGER') && (
          <div className="mt-4 sm:mt-0">
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
            >
              <TrashIcon className="-ml-1 mr-2 h-5 w-5" />
              Delete Deal
            </button>
          </div>
        )}
      </div>
      
      {/* Form */}
      <div className="card max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Deal Name */}
            <div className="col-span-2">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Deal Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`input-field ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Enterprise Software Deal"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600 error-message">{errors.name}</p>
              )}
            </div>
            
            {/* Customer */}
            <div>
              <label htmlFor="customerId" className="block text-sm font-medium text-gray-700 mb-1">
                Customer *
              </label>
              <select
                id="customerId"
                name="customerId"
                value={formData.customerId}
                onChange={handleChange}
                disabled={!!preSelectedCustomerId}
                className={`input-field ${errors.customerId ? 'border-red-500 focus:ring-red-500' : ''}`}
              >
                <option value="">Select a customer</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name} - {customer.company}
                  </option>
                ))}
              </select>
              {errors.customerId && (
                <p className="mt-1 text-xs text-red-600">{errors.customerId}</p>
              )}
            </div>
            
            {/* Lead (Optional) */}
            <div>
              <label htmlFor="leadId" className="block text-sm font-medium text-gray-700 mb-1">
                Lead (Optional)
              </label>
              <select
                id="leadId"
                name="leadId"
                value={formData.leadId}
                onChange={handleChange}
                disabled={!!preSelectedLeadId}
                className="input-field"
              >
                <option value="">Select a lead (optional)</option>
                {leads.map(lead => (
                  <option key={lead.id} value={lead.id}>
                    {lead.name} - {lead.company}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-500">
                Only qualified leads are shown here
              </p>
            </div>
            
            {/* Amount */}
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
                Deal Amount *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">$</span>
                </div>
                <input
                  type="text"
                  id="amount"
                  name="amount"
                  value={formData.amount}
                  onChange={handleAmountChange}
                  className={`input-field pl-7 ${errors.amount ? 'border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="0.00"
                />
              </div>
              {errors.amount && (
                <p className="mt-1 text-xs text-red-600">{errors.amount}</p>
              )}
            </div>
            
            {/* Stage */}
            <div>
              <label htmlFor="stage" className="block text-sm font-medium text-gray-700 mb-1">
                Deal Stage *
              </label>
              <select
                id="stage"
                name="stage"
                value={formData.stage}
                onChange={handleChange}
                className={`input-field ${errors.stage ? 'border-red-500 focus:ring-red-500' : ''}`}
              >
                {dealStages.map(stage => (
                  <option key={stage.value} value={stage.value}>
                    {stage.label}
                  </option>
                ))}
              </select>
              {errors.stage && (
                <p className="mt-1 text-xs text-red-600">{errors.stage}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                {getStageDescription(formData.stage)}
              </p>
            </div>
            
            {/* Expected Close Date */}
            <div>
              <label htmlFor="expectedCloseDate" className="block text-sm font-medium text-gray-700 mb-1">
                Expected Close Date *
              </label>
              <input
                type="date"
                id="expectedCloseDate"
                name="expectedCloseDate"
                value={formData.expectedCloseDate}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                className={`input-field ${errors.expectedCloseDate ? 'border-red-500 focus:ring-red-500' : ''}`}
              />
              {errors.expectedCloseDate && (
                <p className="mt-1 text-xs text-red-600">{errors.expectedCloseDate}</p>
              )}
            </div>
            
            {/* Owner */}
            <div>
              <label htmlFor="ownerId" className="block text-sm font-medium text-gray-700 mb-1">
                Deal Owner *
              </label>
              <select
                id="ownerId"
                name="ownerId"
                value={formData.ownerId}
                onChange={handleChange}
                className={`input-field ${errors.ownerId ? 'border-red-500 focus:ring-red-500' : ''}`}
              >
                <option value="">Select an owner</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
              {errors.ownerId && (
                <p className="mt-1 text-xs text-red-600">{errors.ownerId}</p>
              )}
            </div>
            
            {/* Description */}
            <div className="col-span-2">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows="4"
                value={formData.description}
                onChange={handleChange}
                className="input-field"
                placeholder="Describe the deal, products/services involved, special terms, etc..."
              />
            </div>
          </div>
          
          {/* Warning for Lost deals */}
          {formData.stage === 'LOST' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800">
                <strong>Note:</strong> Marking this deal as "Lost" will move it out of the active pipeline.
                You can still track it for reporting purposes.
              </p>
            </div>
          )}
          
          {/* Success message for Won deals */}
          {formData.stage === 'WON' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800">
                <strong>Congratulations!</strong> This deal has been marked as won. 
                It will contribute to your won deals metrics.
              </p>
            </div>
          )}
          
          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Link
              to="/deals"
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                <>
                  <CheckIcon className="-ml-1 mr-2 h-5 w-5" />
                  {isEditMode ? 'Update Deal' : 'Create Deal'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DealForm;