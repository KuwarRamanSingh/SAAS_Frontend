import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Search, ArrowUpRight, ArrowDownLeft, FileText, UserPlus, Package, Calendar } from "lucide-react";

import { getCombinedSalesLedger, addManualSale, getAllVendors, createVendor } from '../services/api';
import { formatDateTime } from '../utils/formatters';

// Helper function to get exact current local date & time for the input
const getLocalDatetime = () => {
    const tzoffset = (new Date()).getTimezoneOffset() * 60000; // offset in milliseconds
    return (new Date(Date.now() - tzoffset)).toISOString().slice(0, 16);
};

const PaymentManager = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('sales');
    const [loading, setLoading] = useState(false);

    const [salesLedger, setSalesLedger] = useState([]);
    const [vendors, setVendors] = useState([]);

    // FORM STATE: Default date is now current Date + exact Time
    const defaultSaleForm = {
        customerName: '',
        itemsDescription: '',
        totalAmount: '',
        amountReceived: '',
        note: '',
        date: getLocalDatetime()
    };
    const [saleForm, setSaleForm] = useState(defaultSaleForm);

    const defaultVendorForm = { name: '', companyName: '', phone: '', gstin: '', address: '' };
    const [vendorForm, setVendorForm] = useState(defaultVendorForm);

    useEffect(() => {
        if (activeTab === 'sales') fetchSales();
        else fetchVendors();
    }, [activeTab]);

    const fetchSales = async () => {
        setLoading(true);
        try {
            const data = await getCombinedSalesLedger();
            setSalesLedger(data);
        } catch (error) {
            console.error("Failed to fetch sales ledger");
        } finally { setLoading(false); }
    };

    const fetchVendors = async () => {
        setLoading(true);
        try {
            const data = await getAllVendors();
            setVendors(data);
        } catch (error) {
            console.error("Failed to fetch vendors");
        } finally { setLoading(false); }
    };

    const handleSaveManualSale = async () => {
        if (!saleForm.customerName || !saleForm.itemsDescription || !saleForm.totalAmount) {
            return alert("Customer Name, Items, and Total Amount are required!");
        }
        setLoading(true);
        try {
            await addManualSale(saleForm);
            setSaleForm({ ...defaultSaleForm, date: getLocalDatetime() }); // Reset with fresh time
            fetchSales();
            alert("Manual Sale Added!");
        } catch (error) {
            alert("Failed to add manual sale");
        } finally { setLoading(false); }
    };

    const handleSaveVendor = async () => {
        if (!vendorForm.name || !vendorForm.phone) return alert("Name and Phone are required!");
        setLoading(true);
        try {
            await createVendor(vendorForm);
            setVendorForm(defaultVendorForm);
            fetchVendors();
            alert("Vendor Added!");
        } catch (error) {
            alert("Failed to add vendor");
        } finally { setLoading(false); }
    };

    return (
        <div className="bg-gray-50 p-2 md:p-3 h-full flex flex-col overflow-hidden">

            {/* TABS NAVIGATION */}
            <div className="flex gap-2 mb-3 shrink-0 bg-white p-2 rounded-lg shadow-sm border overflow-x-auto">
                <Button
                    onClick={() => setActiveTab('sales')}
                    variant={activeTab === 'sales' ? 'default' : 'outline'}
                    className={`flex-1 sm:flex-none ${activeTab === 'sales' ? 'bg-blue-600 hover:bg-blue-700' : 'text-gray-600'}`}
                >
                    <ArrowUpRight className="h-4 w-4 mr-2" /> Outward / Sales Ledger
                </Button>
                <Button
                    onClick={() => setActiveTab('purchases')}
                    variant={activeTab === 'purchases' ? 'default' : 'outline'}
                    className={`flex-1 sm:flex-none ${activeTab === 'purchases' ? 'bg-purple-600 hover:bg-purple-700' : 'text-gray-600'}`}
                >
                    <ArrowDownLeft className="h-4 w-4 mr-2" /> Inward / Purchases (Vendors)
                </Button>
            </div>

            {/* TAB CONTENT: SALES / OUTWARD */}
            {activeTab === 'sales' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 overflow-hidden animate-in fade-in zoom-in-95 duration-200">

                    {/* Left: Add Manual Sale Form */}
                    <Card className="lg:col-span-4 h-full flex flex-col shadow-sm border min-h-0 overflow-hidden">
                        <CardHeader className="bg-slate-900 text-white py-3 px-4 flex flex-row items-center gap-2 shrink-0">
                            <Package className="h-5 w-5" />
                            <CardTitle className="text-md font-semibold">Add Non-Invoice Sale</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 overflow-y-auto flex-1 custom-scrollbar space-y-4">
                            <p className="text-xs text-gray-500 mb-2">Use this to track inventory leaving the godown without a formal bill/invoice.</p>

                            <div className="space-y-1">
                                <Label className="text-xs">Date & Time</Label>
                                {/* CUSTOM LEFT-ALIGNED BLUE CALENDAR ICON TRICK */}
                                <div className="relative flex items-center">
                                    <Calendar className="absolute left-2.5 h-4 w-4 text-blue-600 pointer-events-none z-10" />
                                    <Input
                                        type="datetime-local"
                                        className="pl-9 h-9 text-sm w-full relative z-0 [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-datetime-edit]:pl-0"
                                        value={saleForm.date}
                                        onChange={e => setSaleForm({ ...saleForm, date: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-xs">Party / Customer Name *</Label>
                                <Input className="h-9 text-sm" value={saleForm.customerName} onChange={e => setSaleForm({ ...saleForm, customerName: e.target.value })} placeholder="e.g. Shyam Ji" />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Items Given *</Label>
                                <Input className="h-9 text-sm" value={saleForm.itemsDescription} onChange={e => setSaleForm({ ...saleForm, itemsDescription: e.target.value })} placeholder="e.g. 50kg Nylon Rope" />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-xs">Total Amount (₹) *</Label>
                                    <Input type="number" className="h-9 text-sm" value={saleForm.totalAmount} onChange={e => setSaleForm({ ...saleForm, totalAmount: e.target.value })} placeholder="0.00" />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Amount Received (₹)</Label>
                                    <Input type="number" className="h-9 text-sm" value={saleForm.amountReceived} onChange={e => setSaleForm({ ...saleForm, amountReceived: e.target.value })} placeholder="0.00" />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Note (Optional)</Label>
                                <Input className="h-9 text-sm" value={saleForm.note} onChange={e => setSaleForm({ ...saleForm, note: e.target.value })} placeholder="Any extra details..." />
                            </div>
                        </CardContent>
                        <div className="p-3 border-t bg-gray-50 shrink-0">
                            <Button onClick={handleSaveManualSale} disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 h-9">
                                {loading ? <Loader2 className="animate-spin h-4 w-4" /> : "Save Entry"}
                            </Button>
                        </div>
                    </Card>

                    {/* Right: Combined Sales Table */}
                    <Card className="lg:col-span-8 flex flex-col h-full shadow-sm border overflow-hidden min-h-0">
                        <CardHeader className="py-3 px-4 border-b shrink-0 bg-blue-50/50">
                            <CardTitle className="text-md font-semibold text-blue-800">Master Sales Tracker (Invoices + Manual)</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 p-0 overflow-auto bg-white custom-scrollbar">
                            {loading ? (
                                <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>
                            ) : (
                                <Table>
                                    <TableHeader className="bg-gray-100 sticky top-0 shadow-sm z-10">
                                        <TableRow>
                                            <TableHead className="whitespace-nowrap py-2">Date & Time</TableHead>
                                            <TableHead className="whitespace-nowrap py-2">Source</TableHead>
                                            <TableHead className="whitespace-nowrap py-2">Party Name</TableHead>
                                            <TableHead className="whitespace-nowrap py-2 max-w-[200px]">Items Despatched</TableHead>
                                            <TableHead className="whitespace-nowrap py-2 text-right">Total (₹)</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {salesLedger.length > 0 ? salesLedger.map((row) => (
                                            <TableRow key={row._id} className="hover:bg-gray-50">
                                                {/* MODIFIED: Using formatDateTime to show both Date and Time beautifully */}
                                                {/* <TableCell className="text-xs font-medium whitespace-nowrap text-gray-700">
                                                    {row.date ? new Date(row.date).toLocaleString('en-IN', {
                                                        day: '2-digit', month: 'short', year: 'numeric',
                                                        hour: '2-digit', minute: '2-digit', hour12: true
                                                    }) : '-'}
                                                </TableCell> */}
                                                <TableCell className="text-xs font-medium whitespace-nowrap text-gray-700">
                                                    {formatDateTime(row.date)}
                                                </TableCell>
                                                <TableCell className="whitespace-nowrap">
                                                    <Badge variant={row.source === 'Invoice' ? 'default' : 'secondary'} className={row.source === 'Invoice' ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}>
                                                        {row.source === 'Invoice' ? `Pakka Bill (${row.invoiceNumber})` : 'Kaccha Bill'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-sm font-semibold text-gray-800 whitespace-nowrap">{row.partyName}</TableCell>
                                                <TableCell className="text-xs text-gray-600 truncate max-w-[200px]" title={row.description}>{row.description}</TableCell>
                                                <TableCell className="text-sm font-bold text-right text-gray-900">₹{row.totalAmount}</TableCell>
                                            </TableRow>
                                        )) : (
                                            <TableRow><TableCell colSpan={5} className="h-32 text-center text-gray-500">No outbound inventory tracked yet.</TableCell></TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* TAB CONTENT: PURCHASES / VENDORS */}
            {activeTab === 'purchases' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 overflow-hidden animate-in fade-in zoom-in-95 duration-200">

                    {/* Left: Add Vendor Form */}
                    <Card className="lg:col-span-4 h-full flex flex-col shadow-sm border min-h-0 overflow-hidden">
                        <CardHeader className="bg-slate-900 text-white py-3 px-4 flex flex-row items-center gap-2 shrink-0">
                            <UserPlus className="h-5 w-5" />
                            <CardTitle className="text-md font-semibold">Add Supplier/Vendor</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 overflow-y-auto flex-1 custom-scrollbar space-y-3">
                            <div className="space-y-1">
                                <Label className="text-xs">Supplier Name *</Label>
                                <Input className="h-9 text-sm" value={vendorForm.name} onChange={e => setVendorForm({ ...vendorForm, name: e.target.value })} placeholder="e.g. Ramesh Seth" />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Company/Agency Name</Label>
                                <Input className="h-9 text-sm" value={vendorForm.companyName} onChange={e => setVendorForm({ ...vendorForm, companyName: e.target.value })} placeholder="e.g. Seth Plastics" />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Phone Number *</Label>
                                <Input className="h-9 text-sm" type="tel" value={vendorForm.phone} onChange={e => setVendorForm({ ...vendorForm, phone: e.target.value })} placeholder="98765..." />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">GSTIN (Optional)</Label>
                                <Input className="h-9 text-sm uppercase" value={vendorForm.gstin} onChange={e => setVendorForm({ ...vendorForm, gstin: e.target.value.toUpperCase() })} />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">City / Address</Label>
                                <Input className="h-9 text-sm" value={vendorForm.address} onChange={e => setVendorForm({ ...vendorForm, address: e.target.value })} />
                            </div>
                        </CardContent>
                        <div className="p-3 border-t bg-gray-50 shrink-0">
                            <Button onClick={handleSaveVendor} disabled={loading} className="w-full bg-purple-600 hover:bg-purple-700 h-9">
                                {loading ? <Loader2 className="animate-spin h-4 w-4" /> : "Save Supplier"}
                            </Button>
                        </div>
                    </Card>

                    {/* Right: Vendor Directory */}
                    <Card className="lg:col-span-8 flex flex-col h-full shadow-sm border overflow-hidden min-h-0">
                        <CardHeader className="py-3 px-4 border-b shrink-0 bg-purple-50/50">
                            <CardTitle className="text-md font-semibold text-purple-800">Supplier & Wholesaler Directory</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 p-0 overflow-auto bg-white custom-scrollbar">
                            {loading ? (
                                <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin text-purple-500" /></div>
                            ) : (
                                <Table>
                                    <TableHeader className="bg-gray-100 sticky top-0 shadow-sm z-10">
                                        <TableRow>
                                            <TableHead className="whitespace-nowrap py-2">Agency/Name</TableHead>
                                            <TableHead className="whitespace-nowrap py-2">Contact</TableHead>
                                            <TableHead className="whitespace-nowrap py-2 text-center">Yet to Give</TableHead>
                                            <TableHead className="whitespace-nowrap py-2 text-center">Action</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {vendors.length > 0 ? vendors.map((vendor) => (
                                            <TableRow key={vendor._id} className="hover:bg-gray-50">
                                                <TableCell className="whitespace-nowrap py-2">
                                                    <p className="font-semibold text-sm text-gray-800">{vendor.companyName || vendor.name}</p>
                                                    {vendor.companyName && <p className="text-xs text-gray-500">{vendor.name}</p>}
                                                </TableCell>
                                                <TableCell className="text-sm whitespace-nowrap text-gray-600 py-2">{vendor.phone}</TableCell>
                                                <TableCell className="text-sm whitespace-nowrap text-center font-medium py-2">
                                                    {vendor.totalOutstanding > 0 ? (
                                                        <span className="text-red-600 bg-red-50 px-2 py-1 rounded">₹{vendor.totalOutstanding}</span>
                                                    ) : vendor.totalOutstanding < 0 ? (
                                                        <span className="text-green-600 bg-green-50 px-2 py-1 rounded">Advance: ₹{Math.abs(vendor.totalOutstanding)}</span>
                                                    ) : (
                                                        <span className="text-gray-500 bg-gray-100 px-2 py-1 rounded">₹0</span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-center whitespace-nowrap py-2">
                                                    <Button variant="outline" size="sm" className="h-8 border-purple-200 text-purple-600 hover:bg-purple-50" onClick={() => navigate(`/payment/vendor/${vendor._id}`)}>
                                                        <FileText className="h-4 w-4 mr-1" /> View Khata
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        )) : (
                                            <TableRow><TableCell colSpan={4} className="h-32 text-center text-gray-500">No suppliers found.</TableCell></TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default PaymentManager;