import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
// Importing Icons from lucide-react (Shadcn default icon library)
import { 
    Menu, 
    LayoutDashboard, 
    CheckSquare, 
    FileText, 
    Users, 
    CreditCard, 
    Receipt, 
    UserCircle
} from 'lucide-react';
import { cn } from "@/lib/utils"; // Shadcn utility for merging classes

const DashboardLayout = ({ children }) => {
    // State to manage sidebar open/close (collapsed) status
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    // useLocation to know which page is currently active to highlight the menu
    const location = useLocation();

    // Menu Configuration Array
    // 'path' will be the URL route. will map these in App.jsx later after showing till now to Sir
    const menuItems = [
        // { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
        { name: 'Tasks', icon: CheckSquare, path: '/tasks' },
        { name: 'Docs', icon: FileText, path: '/docs' },
        { name: 'Employee', icon: Users, path: '/employee' },
        { name: 'Products', icon: FileText, path: '/products' },
        { name: 'Payment', icon: CreditCard, path: '/' }, 
        { name: 'Invoice', icon: Receipt, path: '/invoices' }, 
    ];

    return (
        // Main App Container - Takes full height of the screen
        <div className="flex h-screen bg-gray-100 overflow-hidden">
            
            {/* ==================== LEFT SIDEBAR ==================== */}
            <aside 
                className={cn(
                    "bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out shadow-sm",
                    isSidebarOpen ? "w-64" : "w-20" // Changes width based on state
                )}
            >
                {/* Sidebar Header / Logo Area */}
                <div className="h-16 flex items-center justify-center border-b border-gray-200 px-4">
                    {isSidebarOpen ? (
                        <h1 className="text-xl font-bold text-gray-800 tracking-wider">
                            <span className="text-green-600">S.K.</span> FISHNET
                        </h1>
                    ) : (
                        <h1 className="text-xl font-black text-green-600">SK</h1>
                    )}
                </div>

                {/* Sidebar Navigation Links */}
                <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-2">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link 
                                key={item.name} 
                                to={item.path}
                                title={!isSidebarOpen ? item.name : ""} // Shows tooltip when collapsed
                                className={cn(
                                    "flex items-center px-3 py-2.5 rounded-lg transition-colors group",
                                    isActive 
                                        ? "bg-green-600 text-white shadow-md" 
                                        : "text-black hover:bg-green-300 hover:text-black"
                                )}
                            >
                                <item.icon className={cn("h-5 w-5 flex-shrink-0", isActive ? "text-white" : "text-black group-hover:text-green-600")} />
                                
                                {/* Hide text when sidebar is collapsed */}
                                {isSidebarOpen && (
                                    <span className="ml-3 font-medium text-sm whitespace-nowrap">
                                        {item.name}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </aside>


            {/* ==================== MAIN CONTENT AREA ==================== */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                
                {/* Top Header */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 shadow-sm z-10">
                    <div className="flex items-center">
                        {/* Hamburger Menu Button to toggle sidebar */}
                        <button 
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2 rounded-md text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500"
                            aria-label="Toggle Sidebar"
                        >
                            <Menu className="h-6 w-6" />
                        </button>
                        
                        {/* Breadcrumb or Page Title could go here */}
                        <span className="ml-4 font-semibold text-gray-700 hidden sm:block">
                            Workspace
                        </span>
                    </div>

                    {/* Right side of header (User Profile, etc.) */}
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                            <UserCircle className="h-8 w-8 text-gray-400" />
                            <div className="hidden md:block text-sm">
                                <p className="font-semibold text-gray-700 leading-tight">Admin User</p>
                                <p className="text-gray-500 text-xs">admin@skfishnet.com</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Actual Page Content (Invoice, Tasks, etc. will render here) */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50/50 p-4 md:p-6">
                    {children}
                </main>

            </div>
        </div>
    );
};

export default DashboardLayout;