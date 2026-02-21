import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
    Menu, 
    LayoutDashboard, 
    CheckSquare, 
    FileText, 
    Users, 
    Receipt, 
    UserCircle
} from 'lucide-react';
import { cn } from "@/lib/utils";

/**
 * DashboardLayout
 * Serves as the primary wrapper for the application.
 */
const DashboardLayout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const location = useLocation();

    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
        { name: 'Tasks', icon: CheckSquare, path: '/tasks' },
        { name: 'Payment', icon: CheckSquare, path: '/payment' },
        { name: 'Docs', icon: FileText, path: '/docs' },
        { name: 'Employee', icon: Users, path: '/employee' },
        { name: 'Invoice', icon: Receipt, path: '/invoices' }, 
    ];

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden">
            <aside className={cn("bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out shadow-sm", isSidebarOpen ? "w-55" : "w-20")}>
                <div className="h-16 flex items-center justify-center border-b border-gray-200 px-4">
                    {isSidebarOpen ? (
                        <h1 className="text-xl font-bold text-gray-800 tracking-wider"><span className="text-green-600">S.K.</span> FISHNET</h1>
                    ) : (
                        <h1 className="text-xl font-black text-green-600">SK</h1>
                    )}
                </div>
                <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-2">
                    {menuItems.map((item) => {
                        const isActive = item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path);
                        return (
                            <Link key={item.name} to={item.path} title={!isSidebarOpen ? item.name : ""}
                                className={cn("flex items-center px-3 py-2.5 rounded-lg transition-colors group", isActive ? "bg-green-600 text-white shadow-md" : "text-black hover:bg-green-300 hover:text-black")}
                            >
                                <item.icon className={cn("h-5 w-5 flex-shrink-0", isActive ? "text-white" : "text-black group-hover:text-green-600")} />
                                {isSidebarOpen && <span className="ml-3 font-medium text-sm whitespace-nowrap">{item.name}</span>}
                            </Link>
                        );
                    })}
                </nav>
            </aside>

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 shadow-sm z-10">
                    <div className="flex items-center">
                        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-md text-gray-500 hover:bg-gray-100 focus:outline-none">
                            <Menu className="h-6 w-6" />
                        </button>
                        {/* <span className="ml-4 font-semibold text-gray-700 hidden sm:block">Workspace</span> */}
                    </div>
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
                
                {/* FIX: Reduced padding here from p-4 md:p-6 to p-2 md:p-3 for a tighter fit */}
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50/50 p-2 md:p-3">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;