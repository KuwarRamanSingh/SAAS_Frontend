import React from 'react';
import { Routes, Route } from 'react-router-dom';

import DashboardLayout from './layouts/DashboardLayout';

import MasterDashboard from './pages/MasterDashboard';

// Import Pages
import InvoiceGenerator from './pages/InvoiceGenerator';
import InvoiceList from './pages/InvoiceList';
import ProductManager from './pages/ProductManager';
import EmployeeManager from './pages/EmployeeManager';
import EmployeeProfile from './pages/EmployeeProfile';
import PaymentManager from './pages/PaymentManager';  
import VendorProfile from './pages/VendorProfile';    
import Dashboard from './pages/Dashboard';     

// Import Auth Pages & Bouncer
import Login from './pages/Login';
// import Signup from './pages/Signup';
import ProtectedRoute from './components/ProtectedRoute';

// SAAS Pages
import Onboarding from './pages/Onboarding';

/**
 * Placeholder Component for modules under development.
 */
const PlaceholderPage = ({ title }) => (
  <div className="flex flex-col items-center justify-center h-[70vh] text-gray-500 bg-white rounded-lg border border-dashed border-gray-300 shadow-sm">
    <h2 className="text-3xl font-bold mb-2 text-gray-700">{title}</h2>
    <p className="text-gray-400">This module is currently under development.</p>
  </div>
);

// TEMPORARY: Master Dashboard Component
// const MasterDashboard = () => (
//     <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
//         <h1 className="text-4xl font-black text-green-400 mb-4">GLOBAL ADMIN DASHBOARD</h1>
//         <p className="text-xl text-gray-300">Welcome Boss. Client list and controls will appear here.</p>
//     </div>
// );

function App() {
  return (
    <Routes>
       {/* 1. PUBLIC ROUTES */}
      <Route path="/login" element={<Login />} />
      {/* <Route path="/signup" element={<Signup />} /> */}

      {/* 2. SEMI-PRIVATE ROUTE (Onboarding) */}
      <Route path="/onboarding" element={
        <ProtectedRoute>
          <Onboarding />
        </ProtectedRoute>
      } />

      {/* 3. GOD MODE ROUTE (Master Dashboard) */}
      <Route path="/master-dashboard" element={
        <ProtectedRoute>
            <MasterDashboard />
        </ProtectedRoute>
      } />

      {/* 4. PRIVATE SAAS ROUTES (Client Dashboard) */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/invoices" element={<InvoiceGenerator />} /> 
                <Route path="/invoices/history" element={<InvoiceList />} /> 
                <Route path="/invoices/products" element={<ProductManager />} /> 
                <Route path="/employee" element={<EmployeeManager />} />
                <Route path="/employee/:id" element={<EmployeeProfile />} />  
                <Route path="/payment" element={<PaymentManager />} />   
                <Route path="/payment/vendor/:id" element={<VendorProfile />} />  
                <Route path="/tasks" element={<PlaceholderPage title="Task Management" />} />
                <Route path="/docs" element={<PlaceholderPage title="Document Library" />} />
              </Routes>
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;