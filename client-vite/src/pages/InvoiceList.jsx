import React, { useEffect, useState } from 'react';
import { FaTrash, FaPrint, FaBan } from 'react-icons/fa'; 
import { useNavigate } from 'react-router-dom';
import { Loader2 } from "lucide-react";

// Shadcn UI Components
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

// Services
import { getAllInvoices, cancelInvoice } from '../services/api';
import { formatDateTime } from '../utils/formatters';

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      const data = await getAllInvoices();
      setInvoices(data);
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
        console.error('Error cancelling invoice:', error);
        alert('Failed to cancel invoice. Please try again.');
      }
    }
  };

  // --- CHANGED CODE HERE ---
  // The route to view/print an invoice has changed from '/' to '/invoices'
  const handleView = (invoice) => {
    navigate('/invoices', { state: { invoiceData: invoice } });
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center text-blue-700"> Saved Invoices History</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : (
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-100">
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
                  {invoices.length > 0 ? (
                    invoices.map((inv, index) => {
                      const isCancelled = inv.status === 'Cancelled';
                      return (
                        <TableRow 
                          key={inv._id} 
                          className={isCancelled ? "bg-red-50 text-gray-400 decoration-slice" : "hover:bg-gray-50"}
                        >
                          <TableCell className="font-medium">{index + 1}</TableCell>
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
                            
                            {/* Print Button triggers handleView which navigates to /invoices */}
                            <Button 
                              variant="outline" size="sm" 
                              onClick={() => handleView(inv)} 
                              title="Reprint"
                              className="text-blue-600 hover:text-blue-700 border-blue-200"
                            >
                              <FaPrint />
                            </Button>
                            
                            <Button 
                              variant={isCancelled ? "ghost" : "destructive"} 
                              size="sm" 
                              onClick={() => !isCancelled && handleCancel(inv._id)}
                              title="Cancel Invoice"
                              disabled={isCancelled}
                            >
                              {isCancelled ? <FaBan /> : <FaTrash />}
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        No Invoices Found in Database
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default InvoiceList;