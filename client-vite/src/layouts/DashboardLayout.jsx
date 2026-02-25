import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
    Menu, 
    LayoutDashboard, 
    CheckSquare, 
    FileText, 
    Users, 
    Receipt, 
    UserCircle,
    X
} from 'lucide-react';
import { cn } from "@/lib/utils";

const DashboardLayout = ({ children }) => {
    // Changed for mobile responsiveness
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const location = useLocation();

    // Menu get auto close on window resize
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 768) setIsSidebarOpen(true);
            else setIsSidebarOpen(false);
        };
        // Initial check
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (window.innerWidth < 768) setIsSidebarOpen(false);
    }, [location.pathname]);

    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
        { name: 'Tasks', icon: CheckSquare, path: '/tasks' },
        { name: 'Payment', icon: CheckSquare, path: '/payment' },
        { name: 'Docs', icon: FileText, path: '/docs' },
        { name: 'Employee', icon: Users, path: '/employee' },
        { name: 'Invoice', icon: Receipt, path: '/invoices' }, 
    ];

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden relative">
            
            {/* Overlay for mobile when sidebar is expanded */}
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
                    // Mobile behaviour: absolute position. PC behaviour: relative
                    "absolute md:relative",
                    isSidebarOpen ? "w-64" : "w-16"
                )}
            >
                <div className="h-16 flex items-center justify-between border-b border-gray-200 px-4">
                    {isSidebarOpen ? (
                        <h1 className="text-xl font-bold text-gray-800 tracking-wider whitespace-nowrap overflow-hidden">
                            <span className="text-green-600">S.K.</span> FISHNET
                        </h1>
                    ) : (
                        <h1 className="text-xl font-black text-green-600 mx-auto">SK</h1>
                    )}
                    
                    {/* Close button inside sidebar only for mobile */}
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
                                    isActive ? "bg-green-600 text-white shadow-md" : "text-gray-700 hover:bg-green-100 hover:text-green-800",
                                    !isSidebarOpen && "justify-center px-0"
                                )}
                            >
                                <item.icon className={cn("h-5 w-5 flex-shrink-0", isActive ? "text-white" : "text-gray-500 group-hover:text-green-700")} />
                                {isSidebarOpen && <span className="ml-3 font-medium text-sm whitespace-nowrap">{item.name}</span>}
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
                        <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                            <UserCircle className="h-8 w-8 text-gray-400" />
                            <div className="hidden sm:block text-sm">
                                <p className="font-semibold text-gray-700 leading-tight">Admin User</p>
                                <p className="text-gray-500 text-xs">admin@skfishnet.com</p>
                            </div>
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