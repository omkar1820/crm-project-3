import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import customerApi from '../../api/customerApi';
import toast from 'react-hot-toast';
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  EnvelopeIcon,
  PhoneIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  IdentificationIcon,
  UserIcon,
  CalendarIcon,
} from '@heroicons/react/24/outline';

const CustomerDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCustomerDetails();
  }, [id]);

  const fetchCustomerDetails = async () => {
    try {
      const response = await customerApi.getById(id);
      setCustomer(response.data);
    } catch (error) {
      console.error('Error fetching customer details:', error);
      toast.error('Failed to load customer details');
      navigate('/customers');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete ${customer?.name}? This action cannot be undone.`)) {
      setDeleting(true);
      try {
        await customerApi.delete(id);
        toast.success('Customer deleted successfully!');
        navigate('/customers');
      } catch (error) {
        console.error('Error deleting customer:', error);
        toast.error('Failed to delete customer');
      } finally {
        setDeleting(false);
      }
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
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-gray-500 text-lg">Customer not found</p>
          <Link to="/customers" className="text-blue-600 hover:text-blue-500 mt-2 inline-block">
            Back to Customers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <Link to="/customers" className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500 mb-4">
          <ArrowLeftIcon className="h-4 w-4 mr-1" />
          Back to Customers
        </Link>
        
        <div className="sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">{customer.name}</h1>
            <p className="mt-1 text-sm text-gray-600">{customer.company}</p>
          </div>
          
          <div className="mt-4 sm:mt-0 flex space-x-3">
            <Link
              to={`/customers/edit/${customer.id}`}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <PencilIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" />
              Edit
            </Link>
            
            {(user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_MANAGER') && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Deleting...
                  </>
                ) : (
                  <>
                    <TrashIcon className="-ml-1 mr-2 h-5 w-5" />
                    Delete
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Customer Information Cards */}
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
                  <a href={`mailto:${customer.email}`} className="text-sm text-blue-600 hover:text-blue-500">
                    {customer.email}
                  </a>
                </div>
              </div>
              
              <div className="flex items-start">
                <PhoneIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Phone Number</p>
                  <a href={`tel:${customer.phone}`} className="text-sm text-gray-900">
                    {customer.phone}
                  </a>
                </div>
              </div>
              
              <div className="flex items-start">
                <BuildingOfficeIcon className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-500">Company</p>
                  <p className="text-sm text-gray-900">{customer.company}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <MapPinIcon className="h-5 w-5 mr-2 text-gray-500" />
              Address Information
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-500">Address</p>
                <p className="text-sm text-gray-900">{customer.address}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">City</p>
                  <p className="text-sm text-gray-900">{customer.city}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">State</p>
                  <p className="text-sm text-gray-900">{customer.state}</p>
                </div>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-500">Pincode</p>
                <p className="text-sm text-gray-900">{customer.pincode}</p>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          {(customer.gstNumber || customer.assignedToName) && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <IdentificationIcon className="h-5 w-5 mr-2 text-gray-500" />
                Additional Information
              </h2>
              <div className="space-y-3">
                {customer.gstNumber && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">GST Number</p>
                    <p className="text-sm text-gray-900">{customer.gstNumber}</p>
                  </div>
                )}
                
                {customer.assignedToName && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Assigned To</p>
                    <p className="text-sm text-gray-900">{customer.assignedToName}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Information */}
        <div className="space-y-6">
          {/* Summary Card */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-gray-500">Customer ID</span>
                <span className="text-sm font-medium text-gray-900">#{customer.id}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-gray-500">Status</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Active
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-gray-500">Created</span>
                <span className="text-sm text-gray-900">{formatDate(customer.createdAt)}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-gray-500">Last Updated</span>
                <span className="text-sm text-gray-900">{formatDate(customer.updatedAt)}</span>
              </div>
            </div>
          </div>

          {/* Actions Card */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <button
                onClick={() => window.location.href = `mailto:${customer.email}`}
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <EnvelopeIcon className="h-4 w-4 mr-2" />
                Send Email
              </button>
              <button
                onClick={() => window.location.href = `tel:${customer.phone}`}
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <PhoneIcon className="h-4 w-4 mr-2" />
                Call Customer
              </button>
              <Link
                to={`/customers/edit/${customer.id}`}
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit Customer
              </Link>
            </div>
          </div>

          {/* Assigned To Card */}
          {customer.assignedToName && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <UserIcon className="h-5 w-5 mr-2 text-gray-500" />
                Assigned Representative
              </h2>
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <UserIcon className="h-5 w-5 text-blue-600" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{customer.assignedToName}</p>
                  <p className="text-xs text-gray-500">Sales Representative</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Data Section - Deals, Activities, etc. */}
      <div className="mt-8">
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Related Information</h2>
          <div className="border rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-4 py-3 border-b">
              <nav className="flex space-x-4">
                <button className="text-sm font-medium text-blue-600 border-b-2 border-blue-600 pb-2">
                  Deals
                </button>
                <button className="text-sm font-medium text-gray-500 hover:text-gray-700 pb-2">
                  Activities
                </button>
                <button className="text-sm font-medium text-gray-500 hover:text-gray-700 pb-2">
                  Notes
                </button>
              </nav>
            </div>
            <div className="p-6 text-center text-gray-500">
              <p>No deals found for this customer</p>
              <Link
                to={`/deals/new?customerId=${customer.id}`}
                className="inline-flex items-center text-sm text-blue-600 hover:text-blue-500 mt-2"
              >
                Create a deal for this customer →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetails;