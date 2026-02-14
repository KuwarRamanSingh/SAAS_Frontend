import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { createProduct, getAllProducts } from '../services/api';
import { Loader2, Plus } from "lucide-react";

const ProductManager = () => {
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({ name: '', hsn: '', rate: '', price: '' });
    const [loading, setLoading] = useState(false);

    // Load products on mount
    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        const data = await getAllProducts();
        setProducts(data);
    };

    const handleSave = async () => {
        if (!formData.name || !formData.hsn || !formData.rate) return alert("Fill all fields");
        setLoading(true);
        try {
            await createProduct(formData);
            await fetchProducts(); // Refresh list
            setFormData({ name: '', hsn: '', rate: '', price: '' }); // Reset form
        } catch (error) {
            alert("Failed to save product");
        } finally {
            setLoading(false);
        }
    };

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

            {/* Right: Product List */}
            <Card className="md:col-span-2">
                <CardHeader><CardTitle>Product List</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>HSN</TableHead>
                                <TableHead>GST (%)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.map((p) => (
                                <TableRow key={p._id}>
                                    <TableCell className="font-medium">{p.name}</TableCell>
                                    <TableCell>{p.hsn}</TableCell>
                                    <TableCell>{p.rate}%</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default ProductManager;