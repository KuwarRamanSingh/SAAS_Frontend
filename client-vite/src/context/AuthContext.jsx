import React, { createContext, useState, useEffect, useContext } from 'react';
import { getMe, loginAdmin, logoutAdmin, registerAdmin } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext); 

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); 

    // Asking backend about the current auth status as soon as the app loads
    const checkAuthStatus = async () => {
        try {
            const response = await getMe();
            // response.data will now contain the user data along with business details if the user is authenticated
            setUser(response.data.data || response.data); 
        } catch (error) {
            setUser(null); 
        } finally {
            setLoading(false); 
        }
    };

    // Run this check only once when the app loads
    useEffect(() => {
        checkAuthStatus();
    }, []);

    const login = async (userData) => {
        const response = await loginAdmin(userData);     // fetch the user data from the login API
        await checkAuthStatus(); 
        return response;
    };

    const register = async (userData) => {
        const response = await registerAdmin(userData);     // fetch the user data from the register API
        await checkAuthStatus();
        return response;
    };

    const logout = async () => {
        await logoutAdmin(); // Call the logout API to clear the cookie on the server
        setUser(null); // Clear the user data in state on the client side
    };

    // SAAS HELPER: Extract business data easily for the rest of the app
    const business = user?.businessId || null;

    // Send the user data, business data, and auth functions to the rest of the app
    return (
        <AuthContext.Provider value={{ user, business, loading, login, register, logout, checkAuthStatus }}>
            {children}
        </AuthContext.Provider>
    );
};