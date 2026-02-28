import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, Wallet, History, Plus, Building2 } from "lucide-react";

import { getVendorById, addVendorTransaction } from '../services/api';
import { formatDateTime } from '../utils/formatters'; // Format date properly

const VendorProfile = () => {
    const { id } = useParams(); 
    const navigate = useNavigate();
    
    const [vendor, setVendor] = useState(null);
    const [loading, setLoading] = useState(true);

    // Helper to get local datetime string for input
    const getLocalDatetime = () => {
        const tzoffset = (new Date()).getTimezoneOffset() * 60000; 
        return (new Date(Date.now() - tzoffset)).toISOString().slice(0, 16);
    };

    // Transaction Form State
    const [txnData, setTxnData] = useState({
        type: 'Purchase (Material Received)', 
        amount: '', 
        itemsDescription: '', 
        paymentMode: 'N/A',
        note: '',
        date: getLocalDatetime()
    });
    const [savingTxn, setSavingTxn] = useState(false);

    useEffect(() => {
        fetchVendorDetails();
    }, [id]);

    const fetchVendorDetails = async () => {
        try {
            const data = await getVendorById(id);
            setVendor(data);
        } catch (error) {
            console.error("Failed to fetch vendor", error);
            alert("Vendor not found!");
            navigate('/payment');
        } finally {
            setLoading(false);
        }
    };

    const handleAddTransaction = async () => {
        if (!txnData.amount || Number(txnData.amount) <= 0) return alert("Enter a valid amount");
        if (txnData.type === 'Purchase (Material Received)' && !txnData.itemsDescription) {
            return alert("Please describe what material was received.");
        }

        setSavingTxn(true);
        try {
            await addVendorTransaction(id, txnData);
            // Reset form but keep the current date/time
            setTxnData({ 
                type: 'Purchase (Material Received)', amount: '', itemsDescription: '', paymentMode: 'N/A', note: '', date: getLocalDatetime() 
            }); 
            fetchVendorDetails(); // Refresh to get updated balance
        } catch (error) {
            alert("Failed to add transaction");
        } finally {
            setSavingTxn(false);
        }
    };

    if (loading) return <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin text-purple-600" /></div>;
    if (!vendor) return null;

    return (
        <div className="bg-gray-50 p-2 md:p-3 h-full flex flex-col overflow-hidden">
            
            {/* --- TOP HEADER --- */}
            <div className="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm border mb-3 shrink-0">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={() => navigate('/payment')} className="h-8 w-8 hover:bg-gray-100">
                        <ArrowLeft className="h-5 w-5 text-gray-600" />
                    </Button>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 leading-none">{vendor.companyName || vendor.name}</h2>
                        <p className="text-xs text-gray-500 mt-1">{vendor.phone} {vendor.gstin ? `| GSTIN: ${vendor.gstin}` : ''}</p>
                    </div>
                </div>
                
                {/* Total Balance Badge */}
                <div className="text-right flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-600 hidden sm:inline">Yet to Give:</span>
                    {vendor.totalOutstanding > 0 ? (
                        <Badge className="bg-red-100 text-red-700 hover:bg-red-200 text-lg px-4 py-1 border border-red-300 shadow-sm">
                            Udhar: ₹{vendor.totalOutstanding.toLocaleString('en-IN')}
                        </Badge>
                    ) : vendor.totalOutstanding < 0 ? (
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-200 text-lg px-4 py-1 border border-green-300 shadow-sm">
                            Advance: ₹{Math.abs(vendor.totalOutstanding).toLocaleString('en-IN')}
                        </Badge>
                    ) : (
                        <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-200 text-lg px-4 py-1 border border-gray-300 shadow-sm">
                            Settled: ₹0
                        </Badge>
                    )}
                </div>
            </div>

            {/* --- MAIN CONTENT --- */}
            <Card className="flex-1 flex flex-col shadow-sm border overflow-hidden min-h-0">
                <CardHeader className="bg-purple-50 border-b py-3 px-4 flex flex-row items-center gap-2 shrink-0">
                    <Building2 className="h-5 w-5 text-purple-600" />
                    <CardTitle className="text-md font-semibold text-purple-800">Supplier Ledger (Khata)</CardTitle>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col p-3 overflow-hidden">
                    
                    {/* Add New Transaction Form */}
                    <div className="bg-white p-3 rounded-lg border border-purple-100 shadow-sm mb-3 flex flex-col lg:flex-row gap-3 items-end shrink-0">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full">
                            <div className="space-y-1">
                                <Label className="text-xs text-gray-600">Date & Time</Label>
                                <Input type="datetime-local" className="h-9 text-sm" value={txnData.date} onChange={e => setTxnData({ ...txnData, date: e.target.value })} />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs text-gray-600">Entry Type</Label>
                                <select
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
                                    value={txnData.type}
                                    onChange={(e) => setTxnData({ ...txnData, type: e.target.value })}
                                >
                                    <option value="Purchase (Material Received)">Purchase (Material Came)</option>
                                    <option value="Payment Made"> Payment Made</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs text-gray-600">Amount (₹)</Label>
                                <Input type="number" className="h-9 text-sm" placeholder="0.00" value={txnData.amount} onChange={e => setTxnData({ ...txnData, amount: e.target.value })} />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs text-gray-600">Payment Mode</Label>
                                <select
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm disabled:bg-gray-100"
                                    value={txnData.paymentMode}
                                    onChange={(e) => setTxnData({ ...txnData, paymentMode: e.target.value })}
                                    disabled={txnData.type !== 'Payment Made'} // Only relevant if paying money
                                >
                                    <option value="N/A">N/A (For Purchases)</option>
                                    <option value="Cash">Cash</option>
                                    <option value="Bank Transfer">Bank Transfer</option>
                                    <option value="UPI">UPI</option>
                                </select>
                            </div>
                            <div className="space-y-1 col-span-2">
                                <Label className="text-xs text-gray-600">Description (Item Details / Note)</Label>
                                <Input className="h-9 text-sm" placeholder="e.g. 100kg Nylon, or Chq No. 12345" value={txnData.itemsDescription} onChange={e => setTxnData({ ...txnData, itemsDescription: e.target.value })} />
                            </div>
                            <div className="col-span-2 flex items-end">
                                <Button onClick={handleAddTransaction} disabled={savingTxn} className="w-full bg-purple-600 hover:bg-purple-700 h-9">
                                    {savingTxn ? <Loader2 className="animate-spin h-4 w-4" /> : <><Plus className="h-4 w-4 mr-1" /> Add Entry</>}
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Transaction History Table */}
                    <div className="flex items-center gap-1 mb-2 shrink-0 mt-2">
                        <History className="h-4 w-4 text-gray-500" />
                        <span className="text-sm font-semibold text-gray-600">Ledger History</span>
                    </div>
                    <div className="border rounded-md flex-1 overflow-auto bg-white custom-scrollbar">
                        <Table>
                            <TableHeader className="bg-gray-50 sticky top-0 z-10 shadow-sm">
                                <TableRow>
                                    <TableHead className="whitespace-nowrap py-2">Date</TableHead>
                                    <TableHead className="whitespace-nowrap py-2">Type</TableHead>
                                    <TableHead className="whitespace-nowrap py-2">Description</TableHead>
                                    <TableHead className="whitespace-nowrap py-2">Mode</TableHead>
                                    <TableHead className="whitespace-nowrap py-2 text-right">Amount (₹)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {vendor.transactions && vendor.transactions.length > 0 ? (
                                    [...vendor.transactions].reverse().map((txn, index) => (
                                        <TableRow key={index} className="hover:bg-gray-50">
                                            {/* Using formatDateTime helper here */}
                                            <TableCell className="text-xs font-medium whitespace-nowrap text-gray-600 py-2">
                                                {formatDateTime(txn.date)}
                                            </TableCell>
                                            <TableCell className="whitespace-nowrap py-2">
                                                <Badge variant="outline" className={
                                                    txn.type === 'Purchase (Material Received)' ? 'bg-red-50 text-red-700 border-red-200' :
                                                    'bg-green-50 text-green-700 border-green-200'
                                                }>
                                                    {txn.type}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-sm text-gray-700 py-2">{txn.itemsDescription || '-'}</TableCell>
                                            <TableCell className="text-xs text-gray-500 py-2">{txn.paymentMode !== 'N/A' ? txn.paymentMode : '-'}</TableCell>
                                            
                                            {/* Math Logic: Purchase increases debt (+ red), Payment decreases debt (- green) */}
                                            <TableCell className={`text-sm font-semibold text-right py-2 ${txn.type === 'Purchase (Material Received)' ? 'text-red-600' : 'text-green-600'}`}>
                                                {txn.type === 'Purchase (Material Received)' ? '+ ' : '- '} 
                                                ₹{txn.amount.toLocaleString('en-IN')}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center text-gray-500 text-sm">
                                            No transactions found. Start by adding a purchase or payment!
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                </CardContent>
            </Card>
        </div>
    );
};

export default VendorProfile;