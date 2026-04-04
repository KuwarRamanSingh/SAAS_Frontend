const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';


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
      credentials: 'include', // necessary to include cookies in requests for authentication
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


//----- Employee Services  -----


export const getAllEmployees = async () => {
  return await request('/employees');
};

export const getEmployeeById = async (id) => {
  return await request(`/employees/${id}`);
};

export const createEmployee = async (employeeData) => {
  return await request('/employees', {
    method: 'POST',
    body: JSON.stringify(employeeData),
  });
};

export const updateEmployee = async (id, employeeData) => {
  return await request(`/employees/${id}`, {
    method: 'PUT',
    body: JSON.stringify(employeeData),
  });
};

export const deleteEmployee = async (id) => {
  return await request(`/employees/${id}`, {
    method: 'DELETE',
  });
};

// Add Transaction (Advance, Salary adjustment, etc.)
export const addEmployeeTransaction = async (id, transactionData) => {
  return await request(`/employees/${id}/transaction`, {
    method: 'POST',
    body: JSON.stringify(transactionData),
  });
};

// ----------Payment / Inventory Services  ----------

export const getAllVendors = async () => {
  return await request('/payments/vendors');
};

export const getVendorById = async (id) => {
  return await request(`/payments/vendors/${id}`);
};

export const createVendor = async (vendorData) => {
  return await request('/payments/vendors', {
    method: 'POST',
    body: JSON.stringify(vendorData),
  });
};

export const addVendorTransaction = async (id, transactionData) => {
  return await request(`/payments/vendors/${id}/transaction`, {
    method: 'POST',
    body: JSON.stringify(transactionData),
  });
};

export const getCombinedSalesLedger = async () => {
  return await request('/payments/sales-ledger');
};

export const addManualSale = async (saleData) => {
  return await request('/payments/sales-ledger/manual', {
    method: 'POST',
    body: JSON.stringify(saleData),
  });
};

// ------------- Dashboard Services -----------

export const getDashboardStats = async () => {
  return await request('/dashboard/stats');
}

//-------------- AUthentication Services  -----------

export const registerAdmin = async (userData) => {
    return await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
    });
};

export const loginAdmin = async (userData) => {
    return await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(userData),
    });
};

export const logoutAdmin = async () => {
    return await request('/auth/logout', {
        method: 'POST',
    });
};

export const getMe = async () => {
    return await request('/auth/me', {
        method: 'GET',
    });
};

// BUSINESS / SAAS APIs

export const setupBusiness = async (businessData) => {
    return await request('/business/setup', {
        method: 'PUT',
        body: JSON.stringify(businessData),
    });
};

// GLOBAL ADMIN APIs

export const getAllClients = async () => {
    return await request('/business/clients');
};

export const createClient = async (clientData) => {
    return await request('/business/clients', {
        method: 'POST',
        body: JSON.stringify(clientData),
    });
};

export const deleteClient = async (businessId) => {
    return await request(`/business/clients/${businessId}`, {
        method: 'DELETE',
    });
};