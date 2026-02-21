import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { createProduct, getAllProducts } from '../services/api';
import { Loader2, Plus, Search } from "lucide-react";
import Pagination from '../components/Pagination'; // Imported Pagination here

const ProductManager = () => {
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({ name: '', hsn: '', rate: '', price: '' });
    const [loading, setLoading] = useState(false);

    // --- Search & Pagination States ---
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 5; // show 5 product per page

    useEffect(() => {
        fetchProducts();
    }, []);

    // If user is tying something in search then send them to first page
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    const fetchProducts = async () => {
        const data = await getAllProducts();
        setProducts(data);
    };

    const handleSave = async () => {
        if (!formData.name || !formData.hsn || !formData.rate) return alert("Fill all fields");
        setLoading(true);
        try {
            await createProduct(formData);
            await fetchProducts(); 
            setFormData({ name: '', hsn: '', rate: '', price: '' }); 
        } catch (error) {
            alert("Failed to save product");
        } finally {
            setLoading(false);
        }
    };

    // --- SEARCH & PAGINATION LOGIC ---
    // 1. Fist filter according to pagination logic
    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.hsn.includes(searchQuery)
    );

    // 2. Calculate total pages
    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

    // 3. Slice (cut) data according to current page
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const currentProducts = filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    return (
        <div className="container mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left: Add Product Form */}
            <Card className="md:col-span-1 h-fit">
                <CardHeader className="bg-slate-900 text-white rounded-t-lg">
                    <CardTitle>Add New Item</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 p-4">
                    <div className="space-y-1">
                        <Label>Item Name</Label>
                        <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Nylon Rope" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                            <Label>HSN Code</Label>
                            <Input value={formData.hsn} onChange={e => setFormData({...formData, hsn: e.target.value})} placeholder="1234" />
                        </div>
                        <div className="space-y-1">
                            <Label>GST Rate (%)</Label>
                            <Input type="number" value={formData.rate} onChange={e => setFormData({...formData, rate: e.target.value})} placeholder="18" />
                        </div>
                    </div>
                    <Button onClick={handleSave} disabled={loading} className="w-full bg-green-600 hover:bg-green-700">
                        {loading ? <Loader2 className="animate-spin" /> : <><Plus className="mr-2 h-4 w-4" /> Save Product</>}
                    </Button>
                </CardContent>
            </Card>

            {/* Right: Product List with Search & Pagination */}
            <Card className="md:col-span-2 flex flex-col h-full">
                <CardHeader className="pb-3">
                    <div className="flex justify-between items-center">
                        <CardTitle>Product List</CardTitle>
                        {/* Search Bar */}
                        <div className="relative w-64">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                            <Input 
                                placeholder="Search by name or HSN..." 
                                className="pl-9 h-9"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                    <div className="border rounded-md flex-1">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50">
                                    <TableHead>Name</TableHead>
                                    <TableHead>HSN</TableHead>
                                    <TableHead>GST (%)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {currentProducts.length > 0 ? (
                                    currentProducts.map((p) => (
                                        <TableRow key={p._id}>
                                            <TableCell className="font-medium">{p.name}</TableCell>
                                            <TableCell>{p.hsn}</TableCell>
                                            <TableCell>{p.rate}%</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center text-gray-500">
                                            No products found.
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
                </CardContent>
            </Card>
        </div>
    );
};

export default ProductManager;