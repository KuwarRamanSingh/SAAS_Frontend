import React, { useEffect, useState } from 'react';
import { FaTrash, FaPrint, FaBan } from 'react-icons/fa'; 
import { useNavigate } from 'react-router-dom';
import { Loader2, Search, Calendar, CheckCircle, XCircle, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

import { getAllInvoices, cancelInvoice } from '../services/api';
import { formatDateTime } from '../utils/formatters';
import Pagination from '../components/Pagination'; 

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12; 

  useEffect(() => {
    loadInvoices();
  }, []);

  useEffect(() => {
      setCurrentPage(1);
  }, [searchQuery, startDate, endDate]);

  const loadInvoices = async () => {
    try {
      const data = await getAllInvoices();
      setInvoices(data.reverse()); 
    } catch (error) {
      console.error('Failed to load invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to CANCEL this invoice?')) {
      try {
        await cancelInvoice(id);
        setInvoices(prevInvoices => 
            prevInvoices.map(inv => 
                inv._id === id ? { ...inv, status: 'Cancelled' } : inv
            )
        );
      } catch (error) {
        alert('Failed to cancel invoice. Please try again.');
      }
    }
  };

  const handleView = (invoice) => {
    navigate('/invoices', { state: { invoiceData: invoice } });
  };

  const clearDateFilters = () => {
      setStartDate('');
      setEndDate('');
  };

  const filteredInvoices = invoices.filter(inv => {
      const query = searchQuery.toLowerCase();
      const invoiceNo = String(inv.invoiceNumber).toLowerCase();
      const customerName = (inv.customerDetails?.name || '').toLowerCase();
      const matchesSearch = invoiceNo.includes(query) || customerName.includes(query);

      let matchesDate = true;
      if (startDate || endDate) {
          const invDate = new Date(inv.date || inv.createdAt);
          invDate.setHours(0, 0, 0, 0);

          if (startDate) {
              const start = new Date(startDate);
              start.setHours(0, 0, 0, 0);
              if (invDate < start) matchesDate = false;
          }
          if (endDate) {
              const end = new Date(endDate);
              end.setHours(23, 59, 59, 999); 
              if (invDate > end) matchesDate = false;
          }
      }

      return matchesSearch && matchesDate;
  });

  // CHANGED: Added totalGrossAmount in summary calculation
  const summary = filteredInvoices.reduce((acc, inv) => {
      const amount = Number(inv.taxDetails?.totalAmount) || 0;
      
      // Calculate overall total (Active + Cancelled)
      acc.totalGrossAmount += amount;

      if (inv.status === 'Cancelled') {
          acc.cancelledAmount += amount;
          acc.cancelledCount++;
      } else {
          acc.activeAmount += amount;
          acc.activeCount++;
      }
      return acc;
  }, { activeAmount: 0, activeCount: 0, cancelledAmount: 0, cancelledCount: 0, totalGrossAmount: 0 });

  const totalPages = Math.ceil(filteredInvoices.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentInvoices = filteredInvoices.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <div className="bg-gray-50 p-2 md:p-3 h-full flex flex-col">
      
      {/* SUMMARY DASHBOARD CARDS */}
      {!loading && (
        // CHANGED: Changed grid to 4 columns on large screens
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
            
            {/* Box 1: Total Active Business */}
            <Card className="bg-green-50 border-green-200 shadow-sm">
                <CardContent className="p-3 flex items-center">
                    <div className="p-2 bg-green-100 rounded-full mr-3"><CheckCircle className="h-5 w-5 text-green-600" /></div>
                    <div>
                        <p className="text-xs text-green-600 font-semibold mb-0.5">Active Business</p>
                        <h3 className="text-xl font-bold text-green-900">₹{summary.activeAmount.toFixed(2)}</h3>
                        <p className="text-[10px] text-green-600 mt-0.5">{summary.activeCount} Invoices</p>
                    </div>
                </CardContent>
            </Card>
            
            {/* Box 2: Cancelled Amount */}
            <Card className="bg-red-50 border-red-200 shadow-sm">
                <CardContent className="p-3 flex items-center">
                    <div className="p-2 bg-red-100 rounded-full mr-3"><XCircle className="h-5 w-5 text-red-600" /></div>
                    <div>
                        {/* <p className="text-xs text-red-600 font-semibold mb-0.5">Cancelled Amount</p> */}
                        <p className="text-xs text-red-600 font-semibold mb-0.5">Deleted Amount</p>
                        <h3 className="text-xl font-bold text-red-900">₹{summary.cancelledAmount.toFixed(2)}</h3>
                        <p className="text-[10px] text-red-600 mt-0.5">{summary.cancelledCount} Invoices</p>
                    </div>
                </CardContent>
            </Card>

            {/* Box 3: NEW Gross Total (Active + Cancelled) */}
            <Card className="bg-purple-50 border-purple-200 shadow-sm">
                <CardContent className="p-3 flex items-center">
                    <div className="p-2 bg-purple-100 rounded-full mr-3"><Wallet className="h-5 w-5 text-purple-600" /></div>
                    <div>
                        <p className="text-xs text-purple-600 font-semibold mb-0.5">Gross Billing (All)</p>
                        <h3 className="text-xl font-bold text-purple-900">₹{summary.totalGrossAmount.toFixed(2)}</h3>
                        {/* <p className="text-[10px] text-purple-600 mt-0.5">Active + Cancelled</p> */}
                        <p className="text-[10px] text-purple-600 mt-0.5">Active + Deleted</p>
                    </div>
                </CardContent>
            </Card>

            {/* Box 4: Total Invoices Count */}
            <Card className="bg-blue-50 border-blue-200 shadow-sm">
                <CardContent className="p-3 flex items-center">
                    <div className="p-2 bg-blue-100 rounded-full mr-3"><Calendar className="h-5 w-5 text-blue-600" /></div>
                    <div>
                        <p className="text-xs text-blue-600 font-semibold mb-0.5">Total Invoices</p>
                        <h3 className="text-xl font-bold text-blue-900">{filteredInvoices.length}</h3>
                        <p className="text-[10px] text-blue-600 mt-0.5">Based on current filters</p>
                    </div>
                </CardContent>
            </Card>

        </div>
      )}

      <Card className="flex-1 flex flex-col shadow-sm border">
        <CardHeader className="py-3 px-4 border-b">
          <div className="flex justify-between items-center mb-3">
            <CardTitle className="text-lg font-bold text-blue-700">Saved Invoices History</CardTitle>
          </div>
          
          <div className="flex flex-col lg:flex-row gap-3 justify-between items-end bg-gray-50 p-2 rounded-md border">
            <div className="relative w-full lg:w-72">
                <Label className="text-xs text-gray-500 mb-1 block">Search</Label>
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input placeholder="Invoice No or Customer..." className="pl-9 h-8 text-sm" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto items-end">
                <div className="space-y-1 w-full sm:w-auto">
                    <Label className="text-xs text-gray-500">From Date</Label>
                    <Input type="date" className="h-8 text-sm w-full sm:w-[140px]" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="space-y-1 w-full sm:w-auto">
                    <Label className="text-xs text-gray-500">To Date</Label>
                    <Input type="date" className="h-8 text-sm w-full sm:w-[140px]" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
                {(startDate || endDate) && (
                    <Button variant="ghost" size="sm" onClick={clearDateFilters} className="h-8 text-xs text-red-500 hover:text-red-700 hover:bg-red-50">
                        Clear
                    </Button>
                )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-3">
          {loading ? (
            <div className="flex justify-center items-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : (
            <div className="flex flex-col flex-1 h-full">
                <div className="rounded-md border flex-1 overflow-auto bg-white">
                <Table>
                    <TableHeader className="bg-gray-100 sticky top-0 z-10">
                    <TableRow>
                        <TableHead className="w-[50px] py-2 whitespace-nowrap">#</TableHead>
                        <TableHead className="py-2 whitespace-nowrap">Invoice No</TableHead>
                        <TableHead className="py-2 whitespace-nowrap">Date</TableHead>
                        <TableHead className="py-2 whitespace-nowrap">Customer</TableHead>
                        <TableHead className="py-2 whitespace-nowrap">Total Amount</TableHead>
                        <TableHead className="py-2 whitespace-nowrap">Status</TableHead>
                        <TableHead className="text-center py-2 whitespace-nowrap">Actions</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {currentInvoices.length > 0 ? (
                        currentInvoices.map((inv, index) => {
                        const isCancelled = inv.status === 'Cancelled';
                        // const isCancelled = inv.status === 'Deleted';
                        const rowNumber = startIndex + index + 1; 
                        
                        return (
                            <TableRow key={inv._id} className={isCancelled ? "bg-red-50/50 text-gray-400" : "hover:bg-gray-50"}>
                                <TableCell className="font-medium text-sm py-2 whitespace-nowrap">{rowNumber}</TableCell>
                                <TableCell className="py-2 whitespace-nowrap">
                                    <Badge variant={isCancelled ? "secondary" : "outline"} className="font-mono bg-white text-xs">
                                        {inv.invoiceNumber}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-xs whitespace-nowrap py-2">
                                    {formatDateTime(inv.createdAt || inv.date)}
                                </TableCell>
                                <TableCell className="text-sm py-2 whitespace-nowrap">{inv.customerDetails?.name}</TableCell>
                                <TableCell className="font-bold text-sm py-2 whitespace-nowrap">₹{inv.taxDetails?.totalAmount}</TableCell>
                                <TableCell className="py-2 whitespace-nowrap">
                                    {isCancelled ? 
                                        <Badge variant="destructive" className="text-[10px]">Deleted</Badge> : 
                                        <Badge className="bg-green-500 hover:bg-green-600 text-[10px]">Active</Badge>
                                    }
                                </TableCell>
                                <TableCell className="text-center space-x-2 whitespace-nowrap py-2">
                                    <Button variant="outline" size="sm" onClick={() => handleView(inv)} title="Reprint" className="text-blue-600 hover:text-blue-700 border-blue-200 h-7 w-7 p-0">
                                        <FaPrint className="h-3 w-3" />
                                    </Button>
                                    <Button variant={isCancelled ? "ghost" : "destructive"} size="sm" onClick={() => !isCancelled && handleCancel(inv._id)} title="Cancel Invoice" disabled={isCancelled} className="h-7 w-7 p-0">
                                        {isCancelled ? <FaBan className="h-3 w-3" /> : <FaTrash className="h-3 w-3" />}
                                    </Button>
                                </TableCell>
                            </TableRow>
                        );
                        })
                    ) : (
                        <TableRow>
                            <TableCell colSpan={7} className="h-32 text-center text-gray-500">
                                <div className="flex flex-col items-center justify-center">
                                    <Search className="h-8 w-8 mb-2 text-gray-300" />
                                    <p className="text-sm">No Invoices Found for this criteria</p>
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
                </div>

                <div className="mt-2">
                    <Pagination 
                        currentPage={currentPage} 
                        totalPages={totalPages} 
                        onPageChange={setCurrentPage} 
                    />
                </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default InvoiceList;