/**
 * @file api.js
 * @description Centralized service to handle all HTTP requests to the backend.
 * Uses the native fetch API.
 */

const API_BASE_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ? 'http://localhost:5000/api'
  : 'https://sk-fishnet-be.pigo-pi.com/api';
// const API_BASE_URL = import.meta.env.PROD 
//   ? 'https://sk-fishnet-be.pigo-pi.com/api' 
//   : 'http://localhost:5000/api';
// const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Generic helper function to handle fetch requests with error handling.
 * @param {string} endpoint - The API endpoint (e.g., '/last-number')
 * @param {object} options - Fetch options (method, body, headers)
 * @returns {Promise<any>} - The parsed JSON response
 */
const request = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'API Request Failed');
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error at ${endpoint}:`, error);
    throw error; // Re-throw to handle it in the component
  }
};


// --- PRODUCT SERVICES ---

export const getAllProducts = async () => {
  return await request('/products'); // GET /api/products
};

export const createProduct = async (productData) => {
  return await request('/products', {
    method: 'POST',
    body: JSON.stringify(productData),
  });
};

// --- INVOICE SERVICES ---

export const getAllInvoices = async () => {
  return await request('/invoices');
};

export const getNextInvoiceNumber = async () => {
  return await request('/invoices/last-number');
};

export const createInvoice = async (invoiceData) => {
  return await request('/invoices', {
    method: 'POST',
    body: JSON.stringify(invoiceData),
  });
};

export const cancelInvoice = async (id) => {
  return await request(`/invoices/${id}`, {
    method: 'DELETE',
  });
};


