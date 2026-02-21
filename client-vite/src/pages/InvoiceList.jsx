import React, { useEffect, useState } from 'react';
import { FaTrash, FaPrint, FaBan } from 'react-icons/fa'; 
import { useNavigate } from 'react-router-dom';
import { Loader2, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

import { getAllInvoices, cancelInvoice } from '../services/api';
import { formatDateTime } from '../utils/formatters';
import Pagination from '../components/Pagination'; // Imported Pagination here

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // --- Search & Pagination States ---
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8; // 8 invoices per page

  useEffect(() => {
    loadInvoices();
  }, []);

  // Reset page to 1 when search query changes
  useEffect(() => {
      setCurrentPage(1);
  }, [searchQuery]);

  const loadInvoices = async () => {
    try {
      const data = await getAllInvoices();
      // Revesing and then setting so that latest invoice is visible first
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

  // --- SEARCH & PAGINATION LOGIC ---
  const filteredInvoices = invoices.filter(inv => {
      const query = searchQuery.toLowerCase();
      const invoiceNo = String(inv.invoiceNumber).toLowerCase();
      const customerName = (inv.customerDetails?.name || '').toLowerCase();
      return invoiceNo.includes(query) || customerName.includes(query);
  });

  const totalPages = Math.ceil(filteredInvoices.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentInvoices = filteredInvoices.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <div className="container mx-auto py-8 px-4">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <CardTitle className="text-2xl font-bold text-blue-700">Saved Invoices</CardTitle>
          
          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <Input 
                placeholder="Search by Invoice No or Customer..." 
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : (
            <div className="flex flex-col">
                <div className="rounded-md border overflow-x-auto">
                <Table>
                    <TableHeader className="bg-gray-50">
                    <TableRow>
                        <TableHead className="w-[50px]">#</TableHead>
                        <TableHead>Invoice No</TableHead>
                        <TableHead>Date & Time</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Total Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {currentInvoices.length > 0 ? (
                        currentInvoices.map((inv, index) => {
                        const isCancelled = inv.status === 'Cancelled';
                        // Actual row number based on pagination
                        const rowNumber = startIndex + index + 1; 
                        
                        return (
                            <TableRow 
                            key={inv._id} 
                            className={isCancelled ? "bg-red-50 text-gray-400 decoration-slice" : "hover:bg-gray-50"}
                            >
                            <TableCell className="font-medium">{rowNumber}</TableCell>
                            <TableCell>
                                <Badge variant={isCancelled ? "secondary" : "outline"} className="font-mono">
                                    {inv.invoiceNumber}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-sm">
                                {formatDateTime(inv.createdAt || inv.date)}
                            </TableCell>
                            <TableCell>{inv.customerDetails?.name}</TableCell>
                            <TableCell className="font-bold">₹{inv.taxDetails?.totalAmount}</TableCell>
                            <TableCell>
                                {isCancelled ? 
                                    <Badge variant="destructive">Deleted</Badge> : 
                                    <Badge className="bg-green-500 hover:bg-green-600">Active</Badge>
                                }
                            </TableCell>
                            <TableCell className="text-center space-x-2 whitespace-nowrap">
                                <Button variant="outline" size="sm" onClick={() => handleView(inv)} title="Reprint" className="text-blue-600 hover:text-blue-700 border-blue-200">
                                <FaPrint />
                                </Button>
                                <Button variant={isCancelled ? "ghost" : "destructive"} size="sm" onClick={() => !isCancelled && handleCancel(inv._id)} title="Cancel Invoice" disabled={isCancelled}>
                                {isCancelled ? <FaBan /> : <FaTrash />}
                                </Button>
                            </TableCell>
                            </TableRow>
                        );
                        })
                    ) : (
                        <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center text-gray-500">
                            No Invoices Found
                        </TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
                </div>

                {/* Pagination Component */}
                <Pagination 
                    currentPage={currentPage} 
                    totalPages={totalPages} 
                    onPageChange={setCurrentPage} 
                />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default InvoiceList;