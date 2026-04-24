import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthContext } from './context/AuthContext';

// Common Components
import PrivateRoute from './components/common/PrivateRoute';

// Auth Components
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import VerifyOTP from './components/auth/VerifyOTP';
import ForgotPassword from './components/auth/ForgotPassword';

// Dashboard Components
import Dashboard from './components/dashboard/Dashboard';

// Customer Components
import CustomerList from './components/customers/CustomerList';
import CustomerForm from './components/customers/CustomerForm';
import CustomerDetails from './components/customers/CustomerDetails';

// Lead Components
import LeadList from './components/leads/LeadList';
import LeadForm from './components/leads/LeadForm';
import LeadDetails from './components/leads/LeadDetails';
import AssignedLeads from './components/leads/AssignedLeads';

// Deal Components
import DealList from './components/deals/DealList';
import DealForm from './components/deals/DealForm';
import DealDetails from './components/deals/DealDetails';

// Report Components
import Reports from './components/reports/Reports';

// Layout Components (Optional - if you have them)
// import Navbar from './components/common/Navbar';
// import Sidebar from './components/common/Sidebar';

function App() {
  const { isAuthenticated, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10B981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#EF4444',
              secondary: '#fff',
            },
          },
        }}
      />
      
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} />
        <Route path="/forgot-password" element={!isAuthenticated ? <ForgotPassword /> : <Navigate to="/dashboard" />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        
        {/* Protected Routes with Layout */}
        <Route element={<PrivateRoute />}>
          {/* Dashboard */}
          <Route path="/dashboard" element={<Dashboard />} />
          
          {/* Customer Routes */}
          <Route path="/customers" element={<CustomerList />} />
          <Route path="/customers/new" element={<CustomerForm />} />
          <Route path="/customers/edit/:id" element={<CustomerForm />} />
          <Route path="/customers/:id" element={<CustomerDetails />} />
          
          {/* Lead Routes */}
          <Route path="/leads" element={<LeadList />} />
          <Route path="/leads/assigned" element={<AssignedLeads />} />
          <Route path="/leads/new" element={<LeadForm />} />
          <Route path="/leads/edit/:id" element={<LeadForm />} />
          <Route path="/leads/:id" element={<LeadDetails />} />
          
          {/* Deal Routes */}
          <Route path="/deals" element={<DealList />} />
          <Route path="/deals/new" element={<DealForm />} />
          <Route path="/deals/edit/:id" element={<DealForm />} />
          <Route path="/deals/:id" element={<DealDetails />} />

          {/* Reports Route */}
          <Route path="/reports" element={<Reports />} />
        </Route>
        
        {/* Role-Based Protected Routes Example */}
        <Route 
          path="/admin" 
          element={
            <PrivateRoute allowedRoles={['ROLE_ADMIN']}>
              <AdminPanel />
            </PrivateRoute>
          } 
        />
        
        {/* Catch all route - redirect to dashboard or login */}
        <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
        <Route path="*" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
      </Routes>
    </div>
  );
}

// Placeholder for AdminPanel component (create this separately)
const AdminPanel = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Admin Panel</h1>
      <p>Admin dashboard content goes here</p>
    </div>
  );
};

export default App;