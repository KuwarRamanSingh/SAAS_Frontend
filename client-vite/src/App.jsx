import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import DashboardLayout from './layouts/DashboardLayout';

// Import Pages
import InvoiceGenerator from './pages/InvoiceGenerator';
import InvoiceList from './pages/InvoiceList';
import ProductManager from './pages/ProductManager';
import EmployeeManager from './pages/EmployeeManager';
import EmployeeProfile from './pages/EmployeeProfile';
import PaymentManager from './pages/PaymentManager';  // Importing the PaymentManager component for the payment route
import VendorProfile from './pages/VendorProfile';    // Importing vendor profile from whom the supply is getting recieved
import Dashboard from './pages/Dashboard';     // importing dashboard page on which the graph abd other analytics will be visible

/**
 * Placeholder Component for modules under development.
 */
const PlaceholderPage = ({ title }) => (
  <div className="flex flex-col items-center justify-center h-[70vh] text-gray-500 bg-white rounded-lg border border-dashed border-gray-300 shadow-sm">
    <h2 className="text-3xl font-bold mb-2 text-gray-700">{title}</h2>
    <p className="text-gray-400">This module is currently under development.</p>
  </div>
);

function App() {
  return (
    <Router>
      <DashboardLayout>
        <Routes>
          
          {/* Main Dashboard is now on the root '/' route */}
          {/* <Route path="/" element={<PlaceholderPage title="Dashboard Analytics" />} /> */}
          <Route path="/" element={<Dashboard/>} />

          {/* --- Core Billing Hub Routes --- */}
          <Route path="/invoices" element={<InvoiceGenerator />} /> 
          <Route path="/invoices/history" element={<InvoiceList />} /> 
          <Route path="/invoices/products" element={<ProductManager />} /> 
          <Route path="/employee" element={<EmployeeManager />} />
          <Route path="/employee/:id" element={<EmployeeProfile />} />    // added for employee profile page
          <Route path="/payment" element={<PaymentManager />} />   // added for payment management page
          <Route path="/payment/vendor/:id" element={<VendorProfile />} />    // added for the vendor profile page

          {/* --- Other Sidebar Modules --- */}
          <Route path="/tasks" element={<PlaceholderPage title="Task Management" />} />
          {/* <Route path="/payment" element={<PlaceholderPage title="Manage your Payment" />} /> */}
          <Route path="/docs" element={<PlaceholderPage title="Document Library" />} />
          {/* <Route path="/employee" element={<PlaceholderPage title="Employee Directory" />} /> */}
          
        </Routes>
      </DashboardLayout>
    </Router>
  );
}

export default App;