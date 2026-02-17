/**
 * Formats a date string into a readable Indian format with Time.
 * @param {string} dateString - The ISO date string
 * @returns {string} - Formatted date (e.g., "10 Feb 2026, 10:30 AM")
 */
export const formatDateTime = (dateString) => {
    if (!dateString) return '';
    
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: true 
    };
    
    return new Date(dateString).toLocaleString('en-IN', options);
};

/**
 * Formats date strictly for Input fields (YYYY-MM-DD)
 * @param {Date} dateObj 
 * @returns {string}
 */
export const formatDateForInput = (dateObj) => {
    return dateObj.toISOString().slice(0, 10);
};