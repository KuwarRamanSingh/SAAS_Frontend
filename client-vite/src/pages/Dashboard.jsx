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

    const processedGraphData = useMemo(() => {
        if (!stats?.graphData) return [];
        const rawData = stats.graphData;

        const today = new Date();
        today.setHours(23, 59, 59, 999);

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

    const pieData = [
        { name: 'Revenue', value: overview.totalRevenue || 0, color: '#10b981' }, // Slightly more vibrant green
        { name: 'Vendor Debt', value: overview.vendorDebt || 0, color: '#f43f5e' }, // Vibrant rose/red
        { name: 'Staff Advances', value: overview.employeeAdvance || 0, color: '#6366f1' } // Indigo instead of purple
    ].filter(item => item.value > 0);

    const totalTurnaround = overview.totalRevenue + overview.vendorDebt + overview.employeeAdvance;

    return (
        <div className="bg-gray-50 p-2 md:p-4 h-full overflow-y-auto space-y-5 custom-scrollbar">
            {/* Added a subtle gradient to the main heading */}
            <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600">
                Dashboard Overview
            </h1>

            {/* --- 1. OVERVIEW CARDS --- */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="shadow-sm border-l-4 border-l-emerald-500 hover:shadow-md transition-all duration-200 bg-white">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-1">₹{overview.totalRevenue.toLocaleString('en-IN')}</h3>
                        </div>
                        <div className="h-12 w-12 bg-emerald-50 rounded-full flex items-center justify-center"><TrendingUp className="text-emerald-600 h-6 w-6" /></div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-l-4 border-l-blue-500 hover:shadow-md transition-all duration-200 bg-white">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Active Invoices</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-1">{overview.activeInvoices}</h3>
                        </div>
                        <div className="h-12 w-12 bg-blue-50 rounded-full flex items-center justify-center"><Receipt className="text-blue-600 h-6 w-6" /></div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-l-4 border-l-rose-500 hover:shadow-md transition-all duration-200 bg-white">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Vendor Debt</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-1">₹{overview.vendorDebt.toLocaleString('en-IN')}</h3>
                        </div>
                        <div className="h-12 w-12 bg-rose-50 rounded-full flex items-center justify-center"><Building2 className="text-rose-600 h-6 w-6" /></div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm border-l-4 border-l-indigo-500 hover:shadow-md transition-all duration-200 bg-white">
                    <CardContent className="p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Staff Advances</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-1">₹{overview.employeeAdvance.toLocaleString('en-IN')}</h3>
                        </div>
                        <div className="h-12 w-12 bg-indigo-50 rounded-full flex items-center justify-center"><Users className="text-indigo-600 h-6 w-6" /></div>
                    </CardContent>
                </Card>
            </div>

            {/* --- 2. MIDDLE SECTION: GRAPH & DONUT CHART --- */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* REVENUE GRAPH */}
                <Card className="lg:col-span-2 shadow-sm border-0 ring-1 ring-gray-200 flex flex-col bg-white">
                    <CardHeader className="py-4 px-5 border-b flex flex-row justify-between items-center">
                        <CardTitle className="text-base font-bold text-gray-800">Revenue Trend</CardTitle>
                        <select
                            className="text-sm border rounded-md px-3 py-1.5 bg-gray-50 outline-none cursor-pointer text-gray-700 font-medium hover:bg-gray-100 transition-colors"
                            value={timeFilter}
                            onChange={(e) => setTimeFilter(e.target.value)}
                        >
                            <option value="7days">Last 7 Days</option>
                            <option value="30days">Last 30 Days</option>
                            <option value="year">Monthly (This Year)</option>
                        </select>
                    </CardHeader>
                    <CardContent className="p-4 h-[320px]">
                        {processedGraphData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={processedGraphData} margin={{ top: 20, right: 10, bottom: 0, left: 10 }}>
                                    <defs>
                                        {/* Added Gradient for the Bar */}
                                        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
                                            <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid stroke="#e5e7eb" vertical={false} strokeDasharray="4 4" />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 12, fill: '#6b7280', fontWeight: 500 }}
                                        tickFormatter={(tick) => timeFilter === 'year' ? tick : new Date(tick).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                        axisLine={false} tickLine={false} dy={10}
                                    />
                                    <YAxis tick={{ fontSize: 12, fill: '#6b7280', fontWeight: 500 }} tickFormatter={formatYAxis} axisLine={false} tickLine={false} dx={-10} />
                                    {/* <RechartsTooltip 
                                        formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']} 
                                        labelFormatter={(label) => timeFilter === 'year' ? label : new Date(label).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                                        contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    /> */}
                                    <RechartsTooltip
                                        content={({ active, payload, label }) => {
                                            // Check karte hain ki hover hua hai (active) aur data (payload) available hai ya nahi
                                            if (active && payload && payload.length) {
                                                // Label (Date) ko format kar rahe hain filter ke hisaab se
                                                const formattedLabel = timeFilter === 'year'
                                                    ? label
                                                    : new Date(label).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });

                                                return (
                                                    <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
                                                        <p className="text-xs font-medium text-gray-500 mb-1">{formattedLabel}</p>
                                                        <p className="text-sm font-bold text-gray-800">
                                                            {/* Yahan sirf payload[0] (Pehle item) ka data dikha rahe hain taaki duplicate na ho */}
                                                            Revenue: <span className="text-blue-600">₹{payload[0].value.toLocaleString('en-IN')}</span>
                                                        </p>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                    />
                                    {/* Changed Bar color to gradient and made it a bit thinner for elegance */}
                                    <Bar dataKey="revenue" barSize={timeFilter === 'year' ? 35 : 15} fill="url(#barGradient)" radius={[4, 4, 0, 0]} />
                                    {/* Changed Line color to a dark slate to contrast with the blue bars */}
                                    <Line type="monotone" dataKey="revenue" stroke="#1e293b" strokeWidth={2.5} dot={{ r: 4, fill: '#1e293b', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff' }} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-500 text-sm">No data found for the selected time period.</div>
                        )}
                    </CardContent>
                </Card>

                {/* OVERALL STATISTICS (DONUT CHART) */}
                <Card className="shadow-sm border-0 ring-1 ring-gray-200 flex flex-col relative overflow-hidden bg-white">
                    <CardHeader className="py-4 px-5 border-b z-10">
                        <CardTitle className="text-base font-bold text-gray-800 flex items-center gap-2">
                            <PieChartIcon className="h-5 w-5 text-gray-500" /> Financial Flow
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 h-[320px] flex flex-col items-center justify-center relative">
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-0 pb-8">
                            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Total</span>
                            <span className="text-xl font-black text-gray-800 mt-1">
                                ₹{formatYAxis(totalTurnaround).replace('₹', '')}
                            </span>
                        </div>

                        <div className="w-full h-full z-10">
                            {pieData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="45%"
                                            innerRadius={70}
                                            outerRadius={95}
                                            paddingAngle={4}
                                            dataKey="value"
                                            stroke="none"
                                            minAngle={15}
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip
                                            formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                                            wrapperStyle={{ zIndex: 1000 }}
                                            contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 10px rgb(0 0 0 / 0.1)', backgroundColor: '#fff' }}
                                        />
                                        <Legend verticalAlign="bottom" height={40} iconType="circle" wrapperStyle={{ fontSize: '13px', fontWeight: 500, color: '#4b5563' }} />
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-4">

                {/* Recent Invoices */}
                <Card className="shadow-sm border-0 ring-1 ring-gray-200 flex flex-col min-h-[320px] bg-white">
                    <CardHeader className="py-4 px-5 border-b flex flex-row justify-between items-center">
                        <CardTitle className="text-base font-bold text-gray-800">Recent Invoices</CardTitle>
                        <Button variant="ghost" size="sm" className="text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-8 px-2" onClick={() => navigate('/invoices/history')}>View All <ChevronRight className="h-4 w-4 ml-1" /></Button>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-auto custom-scrollbar">
                        <Table>
                            <TableHeader className="bg-gray-50/80">
                                <TableRow>
                                    <TableHead className="py-3 text-sm font-semibold text-gray-600">Inv No</TableHead>
                                    <TableHead className="py-3 text-sm font-semibold text-gray-600">Party</TableHead>
                                    <TableHead className="py-3 text-sm font-semibold text-gray-600 text-right">Amount</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentInvoices.map((inv) => (
                                    // <TableRow key={inv._id} className="cursor-pointer hover:bg-gray-50/80 transition-colors">
                                    <TableRow key={inv._id} className="cursor-pointer hover:bg-gray-50/80 transition-colors" onClick={() => navigate('/invoices', { state: { invoiceData: inv } })}>
                                        <TableCell className="py-3 text-sm font-mono text-gray-500">{inv.invoiceNumber}</TableCell>
                                        <TableCell className="py-3 text-sm font-semibold text-gray-800">{inv.customerDetails?.name}</TableCell>
                                        <TableCell className="py-3 text-sm text-right font-bold text-emerald-600">₹{inv.taxDetails?.totalAmount.toLocaleString('en-IN')}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Employees Overview */}
                <Card className="shadow-sm border-0 ring-1 ring-gray-200 flex flex-col min-h-[320px] bg-white">
                    <CardHeader className="py-4 px-5 border-b flex flex-row justify-between items-center">
                        <CardTitle className="text-base font-bold text-gray-800">Top Staff Advances</CardTitle>
                        <Button variant="ghost" size="sm" className="text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-8 px-2" onClick={() => navigate('/employee')}>View All <ChevronRight className="h-4 w-4 ml-1" /></Button>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-auto custom-scrollbar">
                        <Table>
                            <TableHeader className="bg-gray-50/80">
                                <TableRow>
                                    <TableHead className="py-3 text-sm font-semibold text-gray-600">Employee Name</TableHead>
                                    <TableHead className="py-3 text-sm font-semibold text-gray-600">Role</TableHead>
                                    <TableHead className="py-3 text-sm font-semibold text-gray-600 text-right">Advance Due</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {topEmployees.filter(emp => emp.outstandingBalance < 0).map((emp) => (
                                    <TableRow key={emp._id} className="cursor-pointer hover:bg-gray-50/80 transition-colors" onClick={() => navigate(`/employee/${emp._id}`)}>
                                        <TableCell className="py-3 text-sm font-semibold text-gray-800">{emp.name}</TableCell>
                                        <TableCell className="py-3 text-sm"><Badge variant="secondary" className="font-normal text-gray-600 bg-gray-100 hover:bg-gray-200">{emp.role}</Badge></TableCell>
                                        <TableCell className="py-3 text-sm text-right text-rose-600 font-bold">₹{Math.abs(emp.outstandingBalance).toLocaleString('en-IN')}</TableCell>
                                    </TableRow>
                                ))}
                                {topEmployees.filter(emp => emp.outstandingBalance < 0).length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center text-sm text-gray-500 py-6">No staff advances found.</TableCell>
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