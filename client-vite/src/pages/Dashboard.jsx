import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp, Users, Receipt, Building2, ChevronRight, PieChart as PieChartIcon } from "lucide-react";

import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { getDashboardStats } from '../services/api';

const formatYAxis = (num) => {
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`; 
    if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;       
    if (num >= 1000) return `₹${(num / 1000).toFixed(1)}k`;           
    return `₹${num}`;
};

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [timeFilter, setTimeFilter] = useState('7days'); 

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await getDashboardStats();
                setStats(data);
            } catch (error) {
                console.error("Failed to load dashboard data");
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    // --- FIX 1: EXACT CALENDAR DAYS FILTERING ---
    const processedGraphData = useMemo(() => {
        if (!stats?.graphData) return [];
        const rawData = stats.graphData; 

        // Get exact dates for filtering
        const today = new Date();
        today.setHours(23, 59, 59, 999); // End of today

        if (timeFilter === '7days') {
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(today.getDate() - 7);
            sevenDaysAgo.setHours(0, 0, 0, 0);
            return rawData.filter(item => new Date(item.date) >= sevenDaysAgo);
        } 
        else if (timeFilter === '30days') {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(today.getDate() - 30);
            thirtyDaysAgo.setHours(0, 0, 0, 0);
            return rawData.filter(item => new Date(item.date) >= thirtyDaysAgo);
        } 
        else if (timeFilter === 'year') {
            const monthlyData = {};
            rawData.forEach(item => {
                const monthName = new Date(item.date).toLocaleString('en-IN', { month: 'short', year: '2-digit' });
                monthlyData[monthName] = (monthlyData[monthName] || 0) + item.revenue;
            });
            return Object.keys(monthlyData).map(month => ({
                date: month,
                revenue: monthlyData[month]
            }));
        }
        return rawData;
    }, [stats, timeFilter]);

    if (loading) return <div className="flex justify-center items-center h-full"><Loader2 className="h-10 w-10 animate-spin text-blue-600" /></div>;
    if (!stats) return <div className="p-4 text-center text-gray-500">Failed to load data.</div>;

    const { overview, recentInvoices, topEmployees } = stats;

    // --- FIX 2: PREPARE DONUT CHART DATA (Remove zero values so it doesn't crash) ---
    const pieData = [
        { name: 'Revenue', value: overview.totalRevenue || 0, color: '#16a34a' },
        { name: 'Vendor Debt', value: overview.vendorDebt || 0, color: '#ef4444' },
        { name: 'Staff Advances', value: overview.employeeAdvance || 0, color: '#8b5cf6' }
    ].filter(item => item.value > 0); 

    const totalTurnaround = overview.totalRevenue + overview.vendorDebt + overview.employeeAdvance;

    return (
        <div className="bg-gray-50 p-2 md:p-4 h-full overflow-y-auto space-y-4 custom-scrollbar">
            <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>

            {/* --- 1. OVERVIEW CARDS --- */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="shadow-sm border border-green-100 bg-green-50/50 hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-green-700">Total Revenue</p>
                            <h3 className="text-2xl font-black text-green-900 mt-1">₹{overview.totalRevenue.toLocaleString('en-IN')}</h3>
                        </div>
                        <div className="h-10 w-10 bg-green-200 rounded-full flex items-center justify-center"><TrendingUp className="text-green-700 h-5 w-5"/></div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border border-blue-100 bg-blue-50/50 hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-blue-700">Active Invoices</p>
                            <h3 className="text-2xl font-black text-blue-900 mt-1">{overview.activeInvoices}</h3>
                        </div>
                        <div className="h-10 w-10 bg-blue-200 rounded-full flex items-center justify-center"><Receipt className="text-blue-700 h-5 w-5"/></div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border border-red-100 bg-red-50/50 hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-red-700">Market Debt (Vendors)</p>
                            <h3 className="text-2xl font-black text-red-900 mt-1">₹{overview.vendorDebt.toLocaleString('en-IN')}</h3>
                        </div>
                        <div className="h-10 w-10 bg-red-200 rounded-full flex items-center justify-center"><Building2 className="text-red-700 h-5 w-5"/></div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border border-purple-100 bg-purple-50/50 hover:shadow-md transition-shadow">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-purple-700">Staff Advances</p>
                            <h3 className="text-2xl font-black text-purple-900 mt-1">₹{overview.employeeAdvance.toLocaleString('en-IN')}</h3>
                        </div>
                        <div className="h-10 w-10 bg-purple-200 rounded-full flex items-center justify-center"><Users className="text-purple-700 h-5 w-5"/></div>
                    </CardContent>
                </Card>
            </div>

            {/* --- 2. MIDDLE SECTION: GRAPH & DONUT CHART --- */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                
                {/* REVENUE GRAPH */}
                <Card className="lg:col-span-2 shadow-sm border flex flex-col">
                    <CardHeader className="py-3 px-4 border-b flex flex-row justify-between items-center bg-white">
                        <CardTitle className="text-md font-semibold text-gray-700">Sales Trend</CardTitle>
                        <select 
                            className="text-xs border rounded-md px-2 py-1 bg-gray-50 outline-none cursor-pointer text-gray-700 font-medium"
                            value={timeFilter}
                            onChange={(e) => setTimeFilter(e.target.value)}
                        >
                            <option value="7days">Last 7 Days</option>
                            <option value="30days">Last 30 Days</option>
                            <option value="year">Monthly (This Year)</option>
                        </select>
                    </CardHeader>
                    <CardContent className="p-4 h-[300px]">
                        {processedGraphData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={processedGraphData} margin={{ top: 10, right: 10, bottom: 0, left: 10 }}>
                                    <CartesianGrid stroke="#f0f0f0" vertical={false} strokeDasharray="3 3" />
                                    <XAxis 
                                        dataKey="date" 
                                        tick={{fontSize: 11, fill: '#6b7280'}} 
                                        tickFormatter={(tick) => timeFilter === 'year' ? tick : new Date(tick).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} 
                                        axisLine={false} tickLine={false} dy={10}
                                    />
                                    <YAxis tick={{fontSize: 11, fill: '#6b7280'}} tickFormatter={formatYAxis} axisLine={false} tickLine={false} dx={-10} />
                                    <RechartsTooltip 
                                        formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']} 
                                        labelFormatter={(label) => timeFilter === 'year' ? label : new Date(label).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="revenue" barSize={timeFilter === 'year' ? 40 : 20} fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                                    <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-500 text-sm">No data found for the selected time period.</div>
                        )}
                    </CardContent>
                </Card>

                {/* OVERALL STATISTICS (DONUT CHART) */}
                <Card className="shadow-sm border flex flex-col relative overflow-hidden">
                    <CardHeader className="py-3 px-4 border-b bg-white z-10">
                        <CardTitle className="text-md font-semibold text-gray-700 flex items-center gap-2">
                            <PieChartIcon className="h-4 w-4 text-gray-500" /> Financial Flow
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 h-[300px] flex flex-col items-center justify-center relative">
                        
                        {/* Absolute Centered Text*/}
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-0 pb-6">
                            <span className="text-xs text-gray-500">Total Turnaround</span>
                            <span className="text-lg font-bold text-gray-800">
                                ₹{formatYAxis(totalTurnaround).replace('₹', '')}
                            </span>
                        </div>

                        {/* Chart (Z-index 10) */}
                        <div className="w-full h-full z-10">
                            {pieData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={65}
                                            outerRadius={85}
                                            paddingAngle={5}
                                            dataKey="value"
                                            stroke="none"
                                            minAngle={15} // Ensures even tiny values are visible
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        {/* FIX 3: Tooltip Wrapper Style to prevent overlap issue */}
                                        <RechartsTooltip 
                                            formatter={(value) => `₹${value.toLocaleString('en-IN')}`} 
                                            wrapperStyle={{ zIndex: 1000 }}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 10px rgb(0 0 0 / 0.15)', backgroundColor: 'rgba(255,255,255,0.95)' }}
                                        />
                                        <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '14px', paddingTop: '10px' }}/>
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-400 text-sm">No financial data yet.</div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* --- 3. RECENT ACTIVITY TABLES --- */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Recent Invoices */}
                <Card className="shadow-sm border flex flex-col min-h-[300px]">
                    <CardHeader className="py-3 px-4 border-b flex flex-row justify-between items-center bg-white">
                        <CardTitle className="text-sm font-semibold text-gray-700">Recent Invoices</CardTitle>
                        <Button variant="ghost" size="sm" className="text-xs text-blue-600 h-6" onClick={() => navigate('/invoices/history')}>View All <ChevronRight className="h-3 w-3 ml-1"/></Button>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-auto custom-scrollbar">
                        <Table>
                            <TableHeader className="bg-gray-50">
                                <TableRow>
                                    <TableHead className="py-2 text-xs">Inv No</TableHead>
                                    <TableHead className="py-2 text-xs">Party</TableHead>
                                    <TableHead className="py-2 text-xs text-right">Amount</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentInvoices.map((inv) => (
                                    <TableRow key={inv._id} className="cursor-pointer hover:bg-blue-50 transition-colors" onClick={() => navigate('/invoices', { state: { invoiceData: inv } })}>
                                        <TableCell className="py-2 text-xs font-mono">{inv.invoiceNumber}</TableCell>
                                        <TableCell className="py-2 text-xs font-medium text-gray-800">{inv.customerDetails?.name}</TableCell>
                                        <TableCell className="py-2 text-xs text-right font-bold text-green-700">₹{inv.taxDetails?.totalAmount.toLocaleString('en-IN')}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Employees Overview */}
                <Card className="shadow-sm border flex flex-col min-h-[300px]">
                    <CardHeader className="py-3 px-4 border-b flex flex-row justify-between items-center bg-white">
                        <CardTitle className="text-sm font-semibold text-gray-700">Top Staff Advances</CardTitle>
                        <Button variant="ghost" size="sm" className="text-xs text-blue-600 h-6" onClick={() => navigate('/employee')}>View All <ChevronRight className="h-3 w-3 ml-1"/></Button>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-auto custom-scrollbar">
                        <Table>
                            <TableHeader className="bg-gray-50">
                                <TableRow>
                                    <TableHead className="py-2 text-xs">Employee Name</TableHead>
                                    <TableHead className="py-2 text-xs">Role</TableHead>
                                    <TableHead className="py-2 text-xs text-right">Advance Due</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {topEmployees.filter(emp => emp.outstandingBalance < 0).map((emp) => (
                                    <TableRow key={emp._id} className="cursor-pointer hover:bg-blue-50 transition-colors" onClick={() => navigate(`/employee/${emp._id}`)}>
                                        <TableCell className="py-2 text-xs font-semibold text-gray-800">{emp.name}</TableCell>
                                        <TableCell className="py-2 text-xs"><Badge variant="outline" className="text-[10px] bg-white">{emp.role}</Badge></TableCell>
                                        <TableCell className="py-2 text-xs text-right text-red-600 font-bold">₹{Math.abs(emp.outstandingBalance).toLocaleString('en-IN')}</TableCell>
                                    </TableRow>
                                ))}
                                {topEmployees.filter(emp => emp.outstandingBalance < 0).length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center text-xs text-gray-500 py-4">No staff advances found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;