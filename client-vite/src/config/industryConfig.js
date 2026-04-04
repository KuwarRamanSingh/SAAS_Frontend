/**
 * SAAS INDUSTRY CONFIGURATION
 * This file acts as a dictionary for dynamic UI rendering based on the tenant's industry.
 * It ensures scalability. Tomorrow if a 'Garage' client comes, just add a new block here
 */

export const industryConfig = {
    'Hospital': {
        labels: {
            customerName: 'Patient Name',
            customerAddress: 'Patient Address',
            documentTitle: 'Medical Bill',
            itemsList: 'Treatments / Medicines',
        },
        features: {
            showDoctorName: true,
            showVehicleDetails: false, 
        }
    },
    'Tent House': {
        labels: {
            customerName: 'Client Name',
            customerAddress: 'Event Venue',
            documentTitle: 'Event Invoice',
            itemsList: 'Equipments / Services',
        },
        features: {
            showEventDate: true,
            showVehicleDetails: true,
        }
    },
    'Grocery': {
        labels: {
            customerName: 'Customer Name',
            customerAddress: 'Delivery Address',
            documentTitle: 'Retail Invoice',
            itemsList: 'Products',
        },
        features: {
            showVehicleDetails: false,
        }
    },
    // Default fallback if industry type is not recognized
    'Default': {
        labels: {
            customerName: 'Customer Name',
            customerAddress: 'Billing Address',
            documentTitle: 'Tax Invoice',
            itemsList: 'Items / Description',
        },
        features: {
            showVehicleDetails: true,
            showEventDate: false,
        }
    }
};

/**
 * Helper function to safely get the configuration for a specific industry.
 */
export const getIndustryConfig = (industryType) => {
    return industryConfig[industryType] || industryConfig['Default'];
};