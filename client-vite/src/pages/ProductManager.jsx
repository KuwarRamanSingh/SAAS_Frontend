import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { createProduct, getAllProducts } from '../services/api';
import { Loader2, Plus, Search } from "lucide-react";
import Pagination from '../components/Pagination'; 

const ProductManager = () => {
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({ name: '', hsn: '', rate: '', price: '' });
    const [loading, setLoading] = useState(false);

    // --- Search & Pagination States ---
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 12; // CHANGED: Show 12 products per page to fill height

    useEffect(() => {
        fetchProducts();
    }, []);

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

    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.hsn.includes(searchQuery)
    );

    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const currentProducts = filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    return (
        // CHANGED: Outer wrapper matched with InvoiceGenerator
        <div className="bg-gray-50 p-2 md:p-3 h-full flex flex-col">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1">
                
                {/* Left: Add Product Form */}
                <Card className="lg:col-span-4 h-fit shadow-sm border">
                    <CardHeader className="bg-slate-900 text-white rounded-t-lg py-3 px-4">
                        <CardTitle className="text-md font-semibold">Add New Item</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 p-4">
                        <div className="space-y-1">
                            <Label className="text-sm">Item Name</Label>
                            <Input className="h-9 text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Nylon Rope" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label className="text-sm">HSN Code</Label>
                                <Input className="h-9 text-sm" value={formData.hsn} onChange={e => setFormData({...formData, hsn: e.target.value})} placeholder="1234" />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-sm">GST Rate (%)</Label>
                                <Input className="h-9 text-sm" type="number" value={formData.rate} onChange={e => setFormData({...formData, rate: e.target.value})} placeholder="18" />
                            </div>
                        </div>
                        <Button onClick={handleSave} disabled={loading} className="w-full bg-green-600 hover:bg-green-700 h-9">
                            {loading ? <Loader2 className="animate-spin" /> : <><Plus className="mr-2 h-4 w-4" /> Save Product</>}
                        </Button>
                    </CardContent>
                </Card>

                {/* Right: Product List with Search & Pagination */}
                <Card className="lg:col-span-8 flex flex-col h-full shadow-sm border">
                    <CardHeader className="py-3 px-4 border-b">
                        <div className="flex justify-between items-center">
                            <CardTitle className="text-md font-semibold text-blue-700">Product List</CardTitle>
                            <div className="relative w-64">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                                <Input 
                                    placeholder="Search by name or HSN..." 
                                    className="pl-9 h-9 text-sm"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                    </CardHeader>
                    
                    <CardContent className="flex-1 flex flex-col p-3">
                        <div className="border rounded-md flex-1 overflow-auto bg-white">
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
                                                <TableCell className="font-medium text-sm">{p.name}</TableCell>
                                                <TableCell className="text-sm">{p.hsn}</TableCell>
                                                <TableCell className="text-sm">{p.rate}%</TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={3} className="h-24 text-center text-gray-500 text-sm">
                                                No products found.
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
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default ProductManager;