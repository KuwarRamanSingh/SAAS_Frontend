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
    LogOut 
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { applyGlobalTheme } from '../utils/theme';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    

    const { user, business, logout } = useAuth(); 
    
    const profileRef = useRef(null);

    useEffect(() => {
        // Whenever the business data changes (especially the theme), we want to re-apply the global theme
        if (business?.theme?.primaryColor) {
            applyGlobalTheme(business.theme.primaryColor);
        }
    }, [business]);

    // Menu get auto close on window resize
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

    // On clicking outside of profile dropdown, it will get closed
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
        { name: 'Payment', icon: CheckSquare, path: '/payment' },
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
                            <span className="text-primary">S.K.</span> FISHNET
                        </h1>
                    ) : (
                        <h1 className="text-xl font-black text-primary mx-auto">SK</h1>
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
                                    // SAAS: 'bg-green-600' ki jagah 'bg-primary' so as to make it dynamic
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

                            {isProfileOpen && (
                                <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 border border-gray-200 z-50">
                                    <div className="px-4 py-3 border-b border-gray-100">
                                        <p className="text-sm font-semibold text-gray-800 truncate">
                                            {business?.name || user?.name || 'Admin User'}
                                        </p>
                                        <p className="text-xs text-gray-500 truncate">
                                            {user?.email || 'admin@skfishnet.com'}
                                        </p>
                                    </div>
                                    
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors mt-1"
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
        </div>
    );
};

export default DashboardLayout;