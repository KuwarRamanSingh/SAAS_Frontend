import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

const ProtectedRoute = ({ children }) => {
    const { user, business, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="h-screen w-screen flex flex-col items-center justify-center bg-gray-50">
                <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                <p className="text-gray-500 font-medium">Verifying session...</p>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // ==========================================
    // SAAS GLOBAL ADMIN LOGIC
    // ==========================================
    const isGlobalAdmin = user.role === 'GlobalAdmin' || user.isGlobalAdmin;

    if (isGlobalAdmin) {
        if (location.pathname !== '/master-dashboard') {
            return <Navigate to="/master-dashboard" replace />;
        }
        return children;
        
    }  else {
        //if normal user tries to sneak into master-dashboard, redirect them to safe path (dashboard)
        if (location.pathname === '/master-dashboard') {
            return <Navigate to="/" replace />;
        }
    }

    // ==========================================
    // SAAS ONBOARDING LOGIC (For normal clients)
    // ==========================================
    
    const needsOnboarding = business && business.industry === 'None';

    if (needsOnboarding && location.pathname !== '/onboarding') {
        return <Navigate to="/onboarding" replace />;
    }

    if (!needsOnboarding && location.pathname === '/onboarding') {
        return <Navigate to="/" replace />; 
    }

    return children;
};

export default ProtectedRoute;