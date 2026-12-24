import React, { createContext, useState, useEffect, useContext } from 'react';
import { getMe, loginAdmin, logoutAdmin, registerAdmin } from '../services/api';
import axios from 'axios'; // Axios for profile update API call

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

    useEffect(() => {
        checkAuthStatus();
    }, []);

    const login = async (userData) => {
        const response = await loginAdmin(userData);    
        await checkAuthStatus(); 
        return response;
    };

    const register = async (userData) => {
        const response = await registerAdmin(userData);    
        await checkAuthStatus();
        return response;
    };

    const logout = async () => {
        await logoutAdmin(); 
        setUser(null); 
    };

    // NAYA: Business Profile Update Function
    const updateBusinessProfile = async (updatedData) => {
        try {
            // Assuming your backend has an endpoint like PUT /api/business or /api/admin/business
            const response = await axios.put('/api/business/update', updatedData, { withCredentials: true });
            await checkAuthStatus(); // Refresh user & business state immediately
            return { success: true, data: response.data };
        } catch (error) {
            console.error("Failed to update business profile", error);
            return { success: false, message: error.response?.data?.message || "Update failed" };
        }
    };

    // SAAS HELPER: Extract business data easily for the rest of the app
    const business = user?.businessId || null;

    return (
        <AuthContext.Provider value={{ user, business, loading, login, register, logout, checkAuthStatus, updateBusinessProfile }}>
            {children}
        </AuthContext.Provider>
    );
};