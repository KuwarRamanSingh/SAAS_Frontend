import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowUpRight, ArrowDownLeft, FileText, UserPlus, Package, Calendar } from "lucide-react";

// --- ZOD & REACT HOOK FORM IMPORTS ---
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { getCombinedSalesLedger, addManualSale, getAllVendors, createVendor } from '../services/api';
import { formatDateTime } from '../utils/formatters';
import { cn } from "@/lib/utils";

// Helper function for local datetime
const getLocalDatetime = () => {
    const tzoffset = (new Date()).getTimezoneOffset() * 60000;
    return (new Date(Date.now() - tzoffset)).toISOString().slice(0, 16);
};

// ==========================================
// 1. ZOD SCHEMAS
// ==========================================

// Schema A: For Manual Sales (Kaccha Bill)
const saleSchema = z.object({
    date: z.string().nonempty("Date is required"),
    customerName: z.string().min(1, "Customer name is required"),
    itemsDescription: z.string().min(1, "Item description is required"),
    // string -> number conversion for totalAmount
    totalAmount: z.string().min(1, "Required").transform(val => Number(val)).refine(val => val > 0, "Must be greater than 0"),
    // amountReceived is optional, convert to number if provided, else 0
    amountReceived: z.string().optional().transform(val => val ? Number(val) : 0).refine(val => val >= 0, "Cannot be negative"),
    note: z.string().optional()
});

// Schema B: For Adding New Vendor
const vendorSchema = z.object({
    name: z.string().min(2, "Vendor name must be at least 2 characters"),
    companyName: z.string().optional(),
    phone: z.string().regex(/^[0-9]{10}$/, "Invalid! Must be exactly 10 digits"),
    gstin: z.string().optional(),
    address: z.string().optional()
});


const PaymentManager = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('sales');
    
    // Alag alag loading states list fetch karne ke liye
    const [fetchingSales, setFetchingSales] = useState(false);
    const [fetchingVendors, setFetchingVendors] = useState(false);
    
    // Alag loading states buttons ke liye
    const [savingSale, setSavingSale] = useState(false);
    const [savingVendor, setSavingVendor] = useState(false);

    const [salesLedger, setSalesLedger] = useState([]);
    const [vendors, setVendors] = useState([]);

    // ==========================================
    // 2. REACT HOOK FORM SETUP (Two Forms)
    // ==========================================

    // Form A: Sale Form Hook
    const { 
        register: registerSale, 
        handleSubmit: handleSaleSubmit, 
        reset: resetSale, 
        formState: { errors: saleErrors } 
    } = useForm({
        resolver: zodResolver(saleSchema),
        defaultValues: { date: getLocalDatetime(), amountReceived: '' } // Set default date
    });

    // Form B: Vendor Form Hook
    const { 
        register: registerVendor, 
        handleSubmit: handleVendorSubmit, 
        reset: resetVendor, 
        formState: { errors: vendorErrors } 
    } = useForm({
        resolver: zodResolver(vendorSchema)
    });

    // Fetch data based on active tab
    useEffect(() => {
        if (activeTab === 'sales') fetchSales();
        else fetchVendors();
    }, [activeTab]);

    const fetchSales = async () => {
        setFetchingSales(true);
        try {
            const data = await getCombinedSalesLedger();
            setSalesLedger(data);
        } catch (error) {
            console.error("Failed to fetch sales ledger");
        } finally { setFetchingSales(false); }
    };

    const fetchVendors = async () => {
        setFetchingVendors(true);
        try {
            const data = await getAllVendors();
            setVendors(data);
        } catch (error) {
            console.error("Failed to fetch vendors");
        } finally { setFetchingVendors(false); }
    };

    // ==========================================
    // 3. SUBMIT HANDLERS
    // ==========================================

    const onSaleSubmit = async (data) => {
        setSavingSale(true);
        try {
            await addManualSale(data); // data is already verified & converted to numbers by Zod
            resetSale({ date: getLocalDatetime(), customerName: '', itemsDescription: '', totalAmount: '', amountReceived: '', note: '' }); // Reset with fresh date
            fetchSales();
            // alert("Manual Sale Added!"); // Optional: Can remove alert for smoother UI
        } catch (error) {
            alert("Failed to add manual sale");
        } finally { setSavingSale(false); }
    };

    const onVendorSubmit = async (data) => {
        setSavingVendor(true);
        try {
            await createVendor(data); // data is verified by Zod
            resetVendor(); // clear form
            fetchVendors();
            // alert("Vendor Added!"); // Optional
        } catch (error) {
            alert("Failed to add vendor");
        } finally { setSavingVendor(false); }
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
                        
                        {/* ADDED FORM TAG HERE */}
                        <form onSubmit={handleSaleSubmit(onSaleSubmit)} className="flex flex-col flex-1 overflow-hidden">
                            <CardContent className="p-4 overflow-y-auto flex-1 custom-scrollbar space-y-4">
                                <p className="text-xs text-gray-500 mb-2">Use this to track inventory leaving the godown without a formal bill.</p>

                                <div className="space-y-1">
                                    <Label className="text-xs">Date & Time</Label>
                                    <div className="relative flex items-center">
                                        <Calendar className="absolute left-2.5 h-4 w-4 text-blue-600 pointer-events-none z-10" />
                                        <Input
                                            type="datetime-local"
                                            className={cn("pl-9 h-9 text-sm w-full relative z-0 [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-datetime-edit]:pl-0", saleErrors.date && "border-red-500")}
                                            {...registerSale('date')}
                                        />
                                    </div>
                                    {saleErrors.date && <p className="text-[10px] text-red-500">{saleErrors.date.message}</p>}
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs">Party / Customer Name *</Label>
                                    <Input className={cn("h-9 text-sm", saleErrors.customerName && "border-red-500")} placeholder="e.g. Shyam Ji" {...registerSale('customerName')} />
                                    {saleErrors.customerName && <p className="text-[10px] text-red-500">{saleErrors.customerName.message}</p>}
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Items Given *</Label>
                                    <Input className={cn("h-9 text-sm", saleErrors.itemsDescription && "border-red-500")} placeholder="e.g. 50kg Nylon Rope" {...registerSale('itemsDescription')} />
                                    {saleErrors.itemsDescription && <p className="text-[10px] text-red-500">{saleErrors.itemsDescription.message}</p>}
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Total Amount (₹) *</Label>
                                        <Input type="number" step="any" className={cn("h-9 text-sm", saleErrors.totalAmount && "border-red-500")} placeholder="0.00" {...registerSale('totalAmount')} />
                                        {saleErrors.totalAmount && <p className="text-[10px] text-red-500">{saleErrors.totalAmount.message}</p>}
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Amt Received (₹)</Label>
                                        <Input type="number" step="any" className={cn("h-9 text-sm", saleErrors.amountReceived && "border-red-500")} placeholder="0.00" {...registerSale('amountReceived')} />
                                        {saleErrors.amountReceived && <p className="text-[10px] text-red-500">{saleErrors.amountReceived.message}</p>}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Note (Optional)</Label>
                                    <Input className="h-9 text-sm" placeholder="Any extra details..." {...registerSale('note')} />
                                </div>
                            </CardContent>
                            <div className="p-3 border-t bg-gray-50 shrink-0">
                                <Button type="submit" disabled={savingSale} className="w-full bg-blue-600 hover:bg-blue-700 h-9">
                                    {savingSale ? <Loader2 className="animate-spin h-4 w-4" /> : "Save Entry"}
                                </Button>
                            </div>
                        </form>
                    </Card>

                    {/* Right: Combined Sales Table */}
                    <Card className="lg:col-span-8 flex flex-col h-full shadow-sm border overflow-hidden min-h-0">
                        <CardHeader className="py-3 px-4 border-b shrink-0 bg-blue-50/50">
                            <CardTitle className="text-md font-semibold text-blue-800">Master Sales Tracker (Invoices + Manual)</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 p-0 overflow-auto bg-white custom-scrollbar relative">
                            {fetchingSales ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/50 z-20">
                                    <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-2" />
                                    <span className="text-sm text-gray-500">Loading ledger...</span>
                                </div>
                            ) : null}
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
                                            <TableCell className="text-sm font-bold text-right text-gray-900">₹{row.totalAmount.toLocaleString('en-IN')}</TableCell>
                                        </TableRow>
                                    )) : (
                                        !fetchingSales && <TableRow><TableCell colSpan={5} className="h-32 text-center text-gray-500">No outbound inventory tracked yet.</TableCell></TableRow>
                                    )}
                                </TableBody>
                            </Table>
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

                        {/* ADDED FORM TAG HERE */}
                        <form onSubmit={handleVendorSubmit(onVendorSubmit)} className="flex flex-col flex-1 overflow-hidden">
                            <CardContent className="p-4 overflow-y-auto flex-1 custom-scrollbar space-y-3">
                                <div className="space-y-1">
                                    <Label className="text-xs">Supplier Name *</Label>
                                    <Input className={cn("h-9 text-sm", vendorErrors.name && "border-red-500")} placeholder="e.g. Ramesh Seth" {...registerVendor('name')} />
                                    {vendorErrors.name && <p className="text-[10px] text-red-500">{vendorErrors.name.message}</p>}
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Company/Agency Name</Label>
                                    <Input className="h-9 text-sm" placeholder="e.g. Seth Plastics" {...registerVendor('companyName')} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Phone Number *</Label>
                                    <Input type="tel" className={cn("h-9 text-sm", vendorErrors.phone && "border-red-500")} placeholder="98765..." {...registerVendor('phone')} />
                                    {vendorErrors.phone && <p className="text-[10px] text-red-500">{vendorErrors.phone.message}</p>}
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">GSTIN (Optional)</Label>
                                    <Input className="h-9 text-sm uppercase" {...registerVendor('gstin')} onChange={(e) => {
                                        // Optional: Force uppercase while typing
                                        e.target.value = e.target.value.toUpperCase();
                                    }}/>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">City / Address</Label>
                                    <Input className="h-9 text-sm" {...registerVendor('address')} />
                                </div>
                            </CardContent>
                            <div className="p-3 border-t bg-gray-50 shrink-0">
                                <Button type="submit" disabled={savingVendor} className="w-full bg-purple-600 hover:bg-purple-700 h-9">
                                    {savingVendor ? <Loader2 className="animate-spin h-4 w-4" /> : "Save Supplier"}
                                </Button>
                            </div>
                        </form>
                    </Card>

                    {/* Right: Vendor Directory */}
                    <Card className="lg:col-span-8 flex flex-col h-full shadow-sm border overflow-hidden min-h-0">
                        <CardHeader className="py-3 px-4 border-b shrink-0 bg-purple-50/50">
                            <CardTitle className="text-md font-semibold text-purple-800">Supplier & Wholesaler Directory</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-1 p-0 overflow-auto bg-white custom-scrollbar relative">
                            {fetchingVendors ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/50 z-20">
                                    <Loader2 className="h-8 w-8 animate-spin text-purple-500 mb-2" />
                                    <span className="text-sm text-gray-500">Loading directory...</span>
                                </div>
                            ) : null}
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
                                                    <span className="text-red-600 bg-red-50 px-2 py-1 rounded">₹{vendor.totalOutstanding.toLocaleString('en-IN')}</span>
                                                ) : vendor.totalOutstanding < 0 ? (
                                                    <span className="text-green-600 bg-green-50 px-2 py-1 rounded">Advance: ₹{Math.abs(vendor.totalOutstanding).toLocaleString('en-IN')}</span>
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
                                        !fetchingVendors && <TableRow><TableCell colSpan={4} className="h-32 text-center text-gray-500">No suppliers found.</TableCell></TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default PaymentManager;