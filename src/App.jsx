import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import DashboardLayout from './layouts/DashboardLayout';

// Import Pages
import InvoiceGenerator from './pages/InvoiceGenerator';
import InvoiceList from './pages/InvoiceList';
import ProductManager from './pages/ProductManager';

// --- Placeholder Component ---
// made for the pages which are yet to be made 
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
          
          {/* --- Working Routes till now */}
          {/* Payment / New Invoice */}
          <Route path="/" element={<InvoiceGenerator />} /> 
          {/* Saved Invoices */}
          <Route path="/invoices" element={<InvoiceList />} /> 
          {/* Manage Products */}
          <Route path="/products" element={<ProductManager />} /> 

          {/* --- New Modules present in Sidebar and is yet to be made --- */}
          {/* <Route path="/dashboard" element={<PlaceholderPage title="Dashboard Analytics" />} /> */}
          <Route path="/tasks" element={<PlaceholderPage title="Task Management" />} />
          <Route path="/docs" element={<PlaceholderPage title="Document Library" />} />
          <Route path="/employee" element={<PlaceholderPage title="Employee Directory" />} />
          
        </Routes>

      </DashboardLayout>
    </Router>
  );
}

export default App;