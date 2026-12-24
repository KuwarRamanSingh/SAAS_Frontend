import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
    Menu, 
    LayoutDashboard, 
    CheckSquare, 
    FileText, 
    Users, 
    Receipt, 
    UserCircle,
    X,
    LogOut,
    Settings,
    Loader2,
    Building2
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { applyGlobalTheme } from '../utils/theme';
import { useAuth } from '../context/AuthContext';
import { setupBusiness } from '../services/api';
import axios from 'axios';
const DashboardLayout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false); // Modal state
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileError, setProfileError] = useState('');
    const [profileSuccess, setProfileSuccess] = useState('');

    const location = useLocation();
    const navigate = useNavigate();
    
    const { user, business, logout, checkAuthStatus } = useAuth(); 
    const profileRef = useRef(null);

    // Form state for business profile
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        address: '',
        gstin: '',
        bankName: '',
        ifscCode: '',
        accountNumber: ''
    });

    // Populate form data whenever business details load/change
    useEffect(() => {
        if (business) {
            setFormData({
                name: business.name || '',
                phone: business.phone || '',
                address: business.address || '',
                gstin: business.gstin || '',
                bankName: business.bankDetails?.bankName || '',
                ifscCode: business.bankDetails?.ifscCode || '',
                accountNumber: business.bankDetails?.accountNumber || ''
            });
        }
    }, [business]);

    useEffect(() => {
        if (business?.theme?.primaryColor) {
            applyGlobalTheme(business.theme.primaryColor);
        }
    }, [business]);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768) setIsSidebarOpen(true);
            else setIsSidebarOpen(false);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (window.innerWidth < 768) setIsSidebarOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
        { name: 'Tasks', icon: CheckSquare, path: '/tasks' },
        { name: 'Payment', icon: Receipt, path: '/payment' },
        { name: 'Docs', icon: FileText, path: '/docs' },
        { name: 'Employee', icon: Users, path: '/employee' },
        { name: 'Invoice', icon: Receipt, path: '/invoices' }, 
    ];

    const handleLogout = async () => {
        try {
            await logout(); 
            navigate('/login'); 
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    // const handleProfileUpdateSubmit = async (e) => {
    //     e.preventDefault();
    //     setSavingProfile(true);
    //     setProfileError('');
    //     setProfileSuccess('');

    //     try {
    //         const payload = {
    //             name: formData.name,
    //             phone: formData.phone,
    //             address: formData.address,
    //             gstin: formData.gstin,
    //             industry: business?.industry || 'Default',
    //             bankDetails: {
    //                 bankName: formData.bankName,
    //                 ifscCode: formData.ifscCode,
    //                 accountNumber: formData.accountNumber
    //             }
    //         };

    //         // Calling backend setup route to update business details
    //         await axios.put('/api/business/setup', payload, { withCredentials: true });
            
    //         // Refresh auth context so that all components & invoices get updated instantly
    //         await checkAuthStatus();
            
    //         setProfileSuccess('Business profile updated successfully!');
    //         setTimeout(() => {
    //             setProfileSuccess('');
    //             setIsSettingsOpen(false);
    //         }, 1500);
    //     } catch (error) {
    //         console.error("Failed to update profile", error);
    //         setProfileError(error.response?.data?.error || 'Failed to update business profile.');
    //     } finally {
    //         setSavingProfile(false);
    //     }
    // };


    const handleProfileUpdateSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileError('');
    setProfileSuccess('');

    try {
        const payload = {
            name: formData.name,
            phone: formData.phone,
            address: formData.address,
            gstin: formData.gstin,
            industry: business?.industry || 'Default',
            bankDetails: {
                bankName: formData.bankName,
                ifscCode: formData.ifscCode,
                accountNumber: formData.accountNumber
            }
        };

        // Seedha apni api.js ka function call karo!
        await setupBusiness(payload);
        
        // Refresh auth context so that all components & invoices get updated instantly
        await checkAuthStatus();
        
        setProfileSuccess('Business profile updated successfully!');
        setTimeout(() => {
            setProfileSuccess('');
            setIsSettingsOpen(false);
        }, 1500);
    } catch (error) {
        console.error("Failed to update profile", error);
        setProfileError(error.message || 'Failed to update business profile.');
    } finally {
        setSavingProfile(false);
    }
};

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden relative">
            
            {isSidebarOpen && window.innerWidth < 768 && (
                <div 
                    className="fixed inset-0 bg-black/40 z-40 transition-opacity"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR */}
            <aside 
                className={cn(
                    "bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out shadow-sm z-50 h-full",
                    "absolute md:relative",
                    isSidebarOpen ? "w-52" : "w-16"
                )}
            >
                <div className="h-16 flex items-center justify-between border-b border-gray-200 px-4">
                    {isSidebarOpen ? (
                        <h1 className="text-xl font-bold text-gray-800 tracking-wider whitespace-nowrap overflow-hidden">
                            <span className="text-primary">{business?.name ? business.name.split(' ')[0] : 'S.K.'}</span> {business?.name ? business.name.split(' ').slice(1).join(' ') : 'FISHNET'}
                        </h1>
                    ) : (
                        <h1 className="text-xl font-black text-primary mx-auto">{business?.name ? business.name.substring(0, 2).toUpperCase() : 'SK'}</h1>
                    )}
                    
                    {isSidebarOpen && (
                        <button className="md:hidden text-gray-500" onClick={() => setIsSidebarOpen(false)}>
                            <X className="h-5 w-5" />
                        </button>
                    )}
                </div>

                <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-2">
                    {menuItems.map((item) => {
                        const isActive = item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path);
                        return (
                            <Link 
                                key={item.name} 
                                to={item.path} 
                                title={!isSidebarOpen ? item.name : ""}
                                className={cn(
                                    "flex items-center px-3 py-2.5 rounded-lg transition-colors group overflow-hidden", 
                                    isActive ? "bg-primary text-primary-foreground shadow-md" : "text-gray-700 hover:bg-gray-100 hover:text-primary",
                                    !isSidebarOpen && "justify-center px-0"
                                )}
                            >
                                <item.icon className={cn("h-5 w-5 flex-shrink-0", isActive ? "text-primary-foreground" : "text-gray-500 group-hover:text-primary")} />
                                {isSidebarOpen && <span className="ml-2 font-medium text-sm whitespace-nowrap">{item.name}</span>}
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            {/* MAIN CONTENT AREA */}
            <div className={cn(
                "flex-1 flex flex-col min-w-0 overflow-hidden transition-all duration-300",
                !isSidebarOpen && window.innerWidth < 768 ? "ml-16" : "ml-0 md:ml-0"
            )}>
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-2 md:px-4 shadow-sm z-10">
                    <div className="flex items-center">
                        <button 
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
                            className="p-2 rounded-md text-gray-500 hover:bg-gray-100 focus:outline-none"
                        >
                            <Menu className="h-6 w-6" />
                        </button>
                    </div>
                    
                    <div className="flex items-center gap-2 md:gap-4">
                        <div className="relative" ref={profileRef}>
                            <button 
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-full md:rounded-lg transition-colors focus:outline-none"
                            >
                                <UserCircle className="h-8 w-8 text-gray-500 hover:text-primary transition-colors" />
                            </button>

                            {/* DROPDOWN MENU */}
                            {isProfileOpen && (
                                <div className="absolute right-0 mt-2 w-60 bg-white rounded-md shadow-lg py-1 border border-gray-200 z-50">
                                    <div className="px-4 py-3 border-b border-gray-100">
                                        <p className="text-sm font-semibold text-gray-800 truncate">
                                            {business?.name || user?.name || 'Admin User'}
                                        </p>
                                        <p className="text-xs text-gray-500 truncate">
                                            {user?.email || 'admin@business.com'}
                                        </p>
                                    </div>
                                    
                                    <button
                                        onClick={() => { setIsProfileOpen(false); setIsSettingsOpen(true); }}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition-colors"
                                    >
                                        <Settings className="h-4 w-4 text-primary" />
                                        Business Settings & Profile
                                    </button>

                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors border-t border-gray-100 mt-1"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>
                
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-2 md:p-3 relative">
                    {children}
                </main>
            </div>

            {/* EDIT BUSINESS PROFILE MODAL */}
            {isSettingsOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="bg-primary text-primary-foreground px-6 py-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Building2 className="h-5 w-5" />
                                <h3 className="font-semibold text-lg">Business Profile & Invoice Settings</h3>
                            </div>
                            <button onClick={() => setIsSettingsOpen(false)} className="text-primary-foreground/80 hover:text-white">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleProfileUpdateSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                            {profileError && <div className="bg-red-50 text-red-700 p-3 rounded text-sm border border-red-200">{profileError}</div>}
                            {profileSuccess && <div className="bg-green-50 text-green-700 p-3 rounded text-sm border border-green-200">{profileSuccess}</div>}

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-700">Business / Company Name *</label>
                                <input 
                                    type="text" 
                                    required
                                    className="w-full h-9 px-3 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-700">Phone Number (Invoice Header)</label>
                                    <input 
                                        type="text" 
                                        className="w-full h-9 px-3 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-700">GSTIN Number</label>
                                    <input 
                                        type="text" 
                                        className="w-full h-9 px-3 border rounded-md text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary"
                                        value={formData.gstin}
                                        onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-700">Business Address (Shown on Invoices)</label>
                                <textarea 
                                    rows="2"
                                    className="w-full p-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>

                            <div className="border-t pt-3">
                                <h4 className="text-sm font-bold text-gray-800 mb-2">Bank Details (For Invoice Footer)</h4>
                                <div className="space-y-3">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-700">Bank Name</label>
                                        <input 
                                            type="text" 
                                            placeholder="e.g. State Bank of India"
                                            className="w-full h-9 px-3 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                            value={formData.bankName}
                                            onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-700">IFSC Code</label>
                                            <input 
                                                type="text" 
                                                placeholder="e.g. SBIN0002923"
                                                className="w-full h-9 px-3 border rounded-md text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary"
                                                value={formData.ifscCode}
                                                onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value.toUpperCase() })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-700">Account Number</label>
                                            <input 
                                                type="text" 
                                                placeholder="e.g. 34059601070"
                                                className="w-full h-9 px-3 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                                value={formData.accountNumber}
                                                onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-4 border-t">
                                <button 
                                    type="button" 
                                    onClick={() => setIsSettingsOpen(false)}
                                    className="px-4 py-2 border rounded-md text-sm text-gray-600 hover:bg-gray-100"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={savingProfile}
                                    className="px-5 py-2 bg-primary text-primary-foreground rounded-md text-sm font-semibold hover:opacity-90 flex items-center gap-2"
                                >
                                    {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardLayout;