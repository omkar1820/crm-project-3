import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import leadApi from '../../api/leadApi';
import customerApi from '../../api/customerApi';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, CheckIcon, TrashIcon } from '@heroicons/react/24/outline';

const LeadForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const isEditMode = !!id;
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    source: '',
    status: 'NEW',
    notes: '',
    assignedToId: '',
    followUpDate: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  const [errors, setErrors] = useState({});
  const [users, setUsers] = useState([]);
  const [customers, setCustomers] = useState([]);

  // Lead status options
  const leadStatuses = [
    { value: 'NEW', label: 'New', color: 'blue' },
    { value: 'CONTACTED', label: 'Contacted', color: 'yellow' },
    { value: 'QUALIFIED', label: 'Qualified', color: 'green' },
    { value: 'PROPOSAL_SENT', label: 'Proposal Sent', color: 'purple' },
    { value: 'NEGOTIATION', label: 'Negotiation', color: 'orange' },
    { value: 'WON', label: 'Won', color: 'emerald' },
    { value: 'LOST', label: 'Lost', color: 'red' }
  ];






  // Lead source options
  const leadSources = [
    'Website',
    'LinkedIn',
    'Facebook',
    'Twitter',
    'Google Ads',
    'Referral',
    'Email Campaign',
    'Conference',
    'Webinar',
    'Cold Call',
    'Partner',
    'Other'
  ];

  useEffect(() => {
    if (isEditMode) {
      fetchLead();
    }
    fetchUsers();
    fetchCustomers();
  }, [id]);

  const fetchLead = async () => {
    try {
      const response = await leadApi.getById(id);
      const lead = response.data;
      setFormData({
        name: lead.name || '',
        email: lead.email || '',
        phone: lead.phone || '',
        company: lead.company || '',
        source: lead.source || '',
        status: lead.status || 'NEW',
        notes: lead.notes || '',
        assignedToId: lead.assignedToId || '',
        followUpDate: lead.followUpDate ? lead.followUpDate.split('T')[0] : ''
      });
    } catch (error) {
      console.error('Error fetching lead:', error);
      toast.error('Failed to fetch lead details');
      navigate('/leads');
    } finally {
      setFetching(false);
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

  const fetchCustomers = async () => {
    try {
      const response = await customerApi.getAll();
      setCustomers(response.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Lead name is required';
    } else if (formData.name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    const phoneRegex = /^[0-9]{10}$/;
    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!phoneRegex.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }
    
    if (!formData.company.trim()) {
      newErrors.company = 'Company name is required';
    }
    
    if (!formData.source) {
      newErrors.source = 'Lead source is required';
    }
    
    if (!formData.status) {
      newErrors.status = 'Lead status is required';
    }
    
    if (formData.followUpDate) {
      const selectedDate = new Date(formData.followUpDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        newErrors.followUpDate = 'Follow-up date cannot be in the past';
      }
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
      const submitData = { ...formData };
      if (!submitData.assignedToId) {
        delete submitData.assignedToId;
      }
      if (!submitData.followUpDate) {
        delete submitData.followUpDate;
      }
      
      if (isEditMode) {
        await leadApi.update(id, submitData);
        toast.success('Lead updated successfully!');
      } else {
        await leadApi.create(submitData);
        toast.success('Lead created successfully!');
      }
      
      navigate('/leads');
    } catch (error) {
      console.error('Error saving lead:', error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete lead "${formData.name}"? This action cannot be undone.`)) {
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

  const getStatusColor = (status) => {
    const statusObj = leadStatuses.find(s => s.value === status);
    return statusObj?.color || 'gray';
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
          <Link to="/leads" className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500 mb-2">
            <ArrowLeftIcon className="h-4 w-4 mr-1" />
            Back to Leads
          </Link>
          <h1 className="text-2xl font-semibold text-gray-900">
            {isEditMode ? 'Edit Lead' : 'Create New Lead'}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {isEditMode ? 'Update lead information' : 'Add a new lead to your sales pipeline'}
          </p>
        </div>
        
        {isEditMode && (
          <div className="mt-4 sm:mt-0">
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
            >
              <TrashIcon className="-ml-1 mr-2 h-5 w-5" />
              Delete Lead
            </button>
          </div>
        )}
      </div>
      
      {/* Form */}
      <div className="card max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Lead Name */}
            <div className="col-span-2 md:col-span-1">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Lead Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`input-field ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Potential Client Ltd"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600 error-message">{errors.name}</p>
              )}
            </div>
            
            {/* Company */}
            <div className="col-span-2 md:col-span-1">
              <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">
                Company Name *
              </label>
              <input
                type="text"
                id="company"
                name="company"
                value={formData.company}
                onChange={handleChange}
                className={`input-field ${errors.company ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Potential Ltd"
              />
              {errors.company && (
                <p className="mt-1 text-xs text-red-600">{errors.company}</p>
              )}
            </div>
            
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`input-field ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="sales@potential.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email}</p>
              )}
            </div>
            
            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className={`input-field ${errors.phone ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="9876543210"
                maxLength="10"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
              )}
            </div>
            
            {/* Lead Source */}
            <div>
              <label htmlFor="source" className="block text-sm font-medium text-gray-700 mb-1">
                Lead Source *
              </label>
              <select
                id="source"
                name="source"
                value={formData.source}
                onChange={handleChange}
                className={`input-field ${errors.source ? 'border-red-500 focus:ring-red-500' : ''}`}
              >
                <option value="">Select source</option>
                {leadSources.map(source => (
                  <option key={source} value={source}>{source}</option>
                ))}
              </select>
              {errors.source && (
                <p className="mt-1 text-xs text-red-600">{errors.source}</p>
              )}
            </div>
            
            {/* Lead Status */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                Lead Status *
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={`input-field ${errors.status ? 'border-red-500 focus:ring-red-500' : ''}`}
              >
                {leadStatuses.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
              {errors.status && (
                <p className="mt-1 text-xs text-red-600">{errors.status}</p>
              )}
              
              {/* Status indicator */}
              {formData.status && (
                <div className="mt-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${getStatusColor(formData.status)}-100 text-${getStatusColor(formData.status)}-800`}>
                    Current Status: {leadStatuses.find(s => s.value === formData.status)?.label}
                  </span>
                </div>
              )}
            </div>
            
            {/* Follow-up Date */}
            <div>
              <label htmlFor="followUpDate" className="block text-sm font-medium text-gray-700 mb-1">
                Follow-up Date
              </label>
              <input
                type="date"
                id="followUpDate"
                name="followUpDate"
                value={formData.followUpDate}
                onChange={handleChange}
                className={`input-field ${errors.followUpDate ? 'border-red-500 focus:ring-red-500' : ''}`}
                min={new Date().toISOString().split('T')[0]}
              />
              {errors.followUpDate && (
                <p className="mt-1 text-xs text-red-600">{errors.followUpDate}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                Set a date for follow-up reminder
              </p>
            </div>
            
            {/* Assigned To */}
            <div>
              <label htmlFor="assignedToId" className="block text-sm font-medium text-gray-700 mb-1">
                Assign To
              </label>
              <select
                id="assignedToId"
                name="assignedToId"
                value={formData.assignedToId}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">Select a sales representative</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Convert to Customer (only for qualified/won leads) */}
            {isEditMode && (formData.status === 'QUALIFIED' || formData.status === 'WON') && (
              <div className="col-span-2">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-sm text-green-800">
                    <strong>Qualified Lead!</strong> Consider converting this lead to a customer.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/customers/new?leadId=${id}`)}
                    className="mt-2 inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200"
                  >
                    Convert to Customer →
                  </button>
                </div>
              </div>
            )}
            
            {/* Notes */}
            <div className="col-span-2">
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                rows="4"
                value={formData.notes}
                onChange={handleChange}
                className="input-field"
                placeholder="Add any additional notes about this lead..."
              />
            </div>
          </div>
          
          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Link
              to="/leads"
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
                  {isEditMode ? 'Update Lead' : 'Create Lead'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeadForm;