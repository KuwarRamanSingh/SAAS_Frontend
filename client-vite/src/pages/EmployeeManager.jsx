import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Search, UserPlus, FileText, ChevronDown, ChevronUp } from "lucide-react";

import { createEmployee, getAllEmployees } from '../services/api';
import Pagination from '../components/Pagination'; 
import { useNavigate } from 'react-router-dom';

const EmployeeManager = () => {
    const [employees, setEmployees] = useState([]);
    
    // Updated Form State with all new fields
    const defaultForm = { 
        name: '', phone: '', email: '', role: 'Worker', 
        fatherName: '', motherName: '', age: '', gender: '',
        address: '', alternateAddress: '', city: '', area: '', state: '', pinCode: '',
        referenceName: '', referencePhone: '', referenceRelation: ''
    };
    const [formData, setFormData] = useState(defaultForm);
    
    // --- DIFFERENT LOADING STATES FOR DIFFERENT OPERATIONS ---
    const [saving, setSaving] = useState(false); // For Save button
    const [fetchingList, setFetchingList] = useState(true); // For table

    const [showAdvanced, setShowAdvanced] = useState(false); 
    const navigate = useNavigate();

    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 10;

    useEffect(() => {
        fetchEmployees();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    const fetchEmployees = async () => {
        setFetchingList(true); 
        try {
            const data = await getAllEmployees();
            setEmployees(data);
        } catch (error) {
            console.error("Failed to fetch employees", error);
        } finally {
            setFetchingList(false);
        }
    };

    const handleSave = async () => {
        if (!formData.name || !formData.phone) return alert("Name and Phone are required fields!");
        setSaving(true); 
        try {
            await createEmployee(formData);
            await fetchEmployees(); 
            setFormData(defaultForm); 
            setShowAdvanced(false);
        } catch (error) {
            alert("Failed to add employee");
        } finally {
            setSaving(false); 
        }
    };

    const filteredEmployees = employees.filter(emp => 
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.phone.includes(searchQuery) ||
        emp.role.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const totalPages = Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const currentEmployees = filteredEmployees.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    return (
        <div className="bg-gray-50 p-2 md:p-3 h-full flex flex-col">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 overflow-hidden">
                
                {/* Left: Add Employee Form */}
                <Card className="lg:col-span-5 h-full flex flex-col shadow-sm border min-h-0 overflow-hidden">
                    <CardHeader className="bg-slate-900 text-white py-3 px-4 flex flex-row items-center justify-between sticky top-0 z-10 shrink-0">
                        <div className="flex items-center gap-2">
                            <UserPlus className="h-5 w-5" />
                            <CardTitle className="text-md font-semibold">Add Employee</CardTitle>
                        </div>
                    </CardHeader>
                    
                    <CardContent className="p-4 overflow-y-auto flex-1 custom-scrollbar">
                        {/* Basic Details */}
                        <div className="space-y-3 mb-4">
                            <h4 className="text-sm font-bold text-blue-800 border-b pb-1">Basic Details</h4>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1 col-span-2">
                                    <Label className="text-xs">Full Name *</Label>
                                    <Input className="h-8 text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ramesh Kumar" />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Phone *</Label>
                                    <Input className="h-8 text-sm" type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="98765..." />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs">Role</Label>
                                    <Input className="h-8 text-sm" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} placeholder="Worker" />
                                </div>
                            </div>
                        </div>

                        <div 
                            className="flex items-center justify-center gap-1 text-xs text-gray-500 cursor-pointer hover:text-blue-600 mb-3 bg-gray-100 py-1.5 rounded"
                            onClick={() => setShowAdvanced(!showAdvanced)}
                        >
                            {showAdvanced ? <><ChevronUp className="h-4 w-4"/> Hide Details</> : <><ChevronDown className="h-4 w-4"/> Fill Full Form (Optional)</>}
                        </div>

                        {/* Advanced Fields */}
                        {showAdvanced && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                
                                <div className="space-y-2">
                                    <h4 className="text-sm font-bold text-blue-800 border-b pb-1">Personal Info</h4>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Father's Name</Label>
                                            <Input className="h-8 text-sm" value={formData.fatherName} onChange={e => setFormData({...formData, fatherName: e.target.value})} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Mother's Name</Label>
                                            <Input className="h-8 text-sm" value={formData.motherName} onChange={e => setFormData({...formData, motherName: e.target.value})} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Age</Label>
                                            <Input className="h-8 text-sm" type="number" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Gender</Label>
                                            <select className="flex h-8 w-full rounded-md border border-input bg-background px-3 py-1 text-xs shadow-sm"
                                                value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})}>
                                                <option value="">Select</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <h4 className="text-sm font-bold text-blue-800 border-b pb-1">Address & Contact</h4>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1 col-span-2">
                                            <Label className="text-xs">Email ID (Optional)</Label>
                                            <Input className="h-8 text-sm" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                                        </div>
                                        <div className="space-y-1 col-span-2">
                                            <Label className="text-xs">Primary Address</Label>
                                            <Input className="h-8 text-sm" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                                        </div>
                                        <div className="space-y-1 col-span-2">
                                            <Label className="text-xs">Alternate Address</Label>
                                            <Input className="h-8 text-sm" value={formData.alternateAddress} onChange={e => setFormData({...formData, alternateAddress: e.target.value})} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">City</Label>
                                            <Input className="h-8 text-sm" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Area / Landmark</Label>
                                            <Input className="h-8 text-sm" value={formData.area} onChange={e => setFormData({...formData, area: e.target.value})} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">State</Label>
                                            <Input className="h-8 text-sm" value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">PIN Code</Label>
                                            <Input className="h-8 text-sm" value={formData.pinCode} onChange={e => setFormData({...formData, pinCode: e.target.value})} />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <h4 className="text-sm font-bold text-red-800 border-b pb-1 border-red-200">Emergency / Reference</h4>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1 col-span-2">
                                            <Label className="text-xs">Reference Name</Label>
                                            <Input className="h-8 text-sm" value={formData.referenceName} onChange={e => setFormData({...formData, referenceName: e.target.value})} placeholder="Friend/Family Name" />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Ref. Phone</Label>
                                            <Input className="h-8 text-sm" value={formData.referencePhone} onChange={e => setFormData({...formData, referencePhone: e.target.value})} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Relation</Label>
                                            <Input className="h-8 text-sm" value={formData.referenceRelation} onChange={e => setFormData({...formData, referenceRelation: e.target.value})} placeholder="e.g. Brother" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                    </CardContent>
                    
                    <div className="p-3 border-t bg-gray-50 shrink-0">
                        {/* Using saving state here */}
                        <Button onClick={handleSave} disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700 h-10">
                            {saving ? <Loader2 className="animate-spin" /> : <><Plus className="mr-2 h-4 w-4" /> Save Employee</>}
                        </Button>
                    </div>
                </Card>

                {/* Right: Employee List */}
                <Card className="lg:col-span-7 flex flex-col h-full shadow-sm border">
                    <CardHeader className="py-3 px-4 border-b">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                            <CardTitle className="text-md font-semibold text-blue-700">Staff Directory</CardTitle>
                            <div className="relative w-full sm:w-64">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                                <Input placeholder="Search by name, phone or role..." className="pl-9 h-9 text-sm" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                            </div>
                        </div>
                    </CardHeader>
                    
                    <CardContent className="flex-1 flex flex-col p-3">
                        <div className="border rounded-md flex-1 overflow-auto bg-white relative">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gray-50">
                                        <TableHead className="whitespace-nowrap">Name</TableHead>
                                        <TableHead className="whitespace-nowrap">Contact</TableHead>
                                        <TableHead className="whitespace-nowrap">Role</TableHead>
                                        <TableHead className="whitespace-nowrap text-center">Balance</TableHead>
                                        <TableHead className="whitespace-nowrap text-center">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {/* Using fetchingList state here */}
                                    {fetchingList ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-32 text-center">
                                                <div className="flex flex-col items-center justify-center">
                                                    <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-2" />
                                                    <span className="text-sm text-gray-500">Loading directory...</span>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : currentEmployees.length > 0 ? (
                                        currentEmployees.map((emp) => (
                                            <TableRow key={emp._id}>
                                                <TableCell className="font-semibold text-sm whitespace-nowrap text-gray-800">{emp.name}</TableCell>
                                                <TableCell className="text-sm whitespace-nowrap text-gray-600">{emp.phone}</TableCell>
                                                <TableCell className="text-sm whitespace-nowrap"><Badge variant="outline" className="bg-gray-100 text-gray-700">{emp.role}</Badge></TableCell>
                                                <TableCell className="text-sm whitespace-nowrap text-center font-medium">
                                                    {emp.outstandingBalance > 0 ? <span className="text-red-600">₹{emp.outstandingBalance}</span> : emp.outstandingBalance < 0 ? <span className="text-green-600">₹{Math.abs(emp.outstandingBalance)}</span> : <span className="text-gray-500">₹0</span>}
                                                </TableCell>
                                                <TableCell className="text-center whitespace-nowrap">
                                                    <Button variant="outline" size="sm" className="h-8 border-blue-200 text-blue-600 hover:bg-blue-50" onClick={() => navigate(`/employee/${emp._id}`)}>
                                                        <FileText className="h-4 w-4 mr-1" /> View
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-32 text-center text-gray-500 text-sm">No employees found.</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                        <div className="mt-2">
                            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default EmployeeManager;