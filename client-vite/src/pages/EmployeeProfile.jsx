import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, ShieldCheck, Wallet, History, Plus, User } from "lucide-react";

import { getEmployeeById, updateEmployee, addEmployeeTransaction } from '../services/api';
import { formatDateTime } from '../utils/formatters';

const EmployeeProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);

    const [profileData, setProfileData] = useState({
        name: '', phone: '', email: '', role: '',
        fatherName: '', motherName: '', age: '', gender: '',
        address: '', alternateAddress: '', city: '', area: '', state: '', pinCode: '',
        referenceName: '', referencePhone: '', referenceRelation: '',
        kyc: { aadharNumber: '', panNumber: '', bankName: '', accountNumber: '', ifscCode: '', status: 'Pending' }
    });

    const [savingProfile, setSavingProfile] = useState(false);

    const [txnData, setTxnData] = useState({
        type: 'Advance Given', amount: '', description: '', date: new Date().toISOString().slice(0, 16)
    });
    const [savingTxn, setSavingTxn] = useState(false);

    useEffect(() => {
        fetchEmployeeDetails();
    }, [id]);

    const fetchEmployeeDetails = async () => {
        try {
            const data = await getEmployeeById(id);
            setEmployee(data);
            setProfileData({
                name: data.name || '', phone: data.phone || '', email: data.email || '', role: data.role || '',
                fatherName: data.fatherName || '', motherName: data.motherName || '', age: data.age || '', gender: data.gender || '',
                address: data.address || '', alternateAddress: data.alternateAddress || '', city: data.city || '', area: data.area || '', state: data.state || '', pinCode: data.pinCode || '',
                referenceName: data.referenceName || '', referencePhone: data.referencePhone || '', referenceRelation: data.referenceRelation || '',
                kyc: data.kyc || { aadharNumber: '', panNumber: '', bankName: '', accountNumber: '', ifscCode: '', status: 'Pending' }
            });
        } catch (error) {
            alert("Employee not found!");
            navigate('/employee');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProfile = async () => {
        setSavingProfile(true);
        try {
            await updateEmployee(id, profileData);
            alert("Employee Profile Updated Successfully!");
            fetchEmployeeDetails();
        } catch (error) {
            alert("Failed to update profile");
        } finally {
            setSavingProfile(false);
        }
    };

    const handleKycChange = (field, value) => {
        setProfileData(prev => ({ ...prev, kyc: { ...prev.kyc, [field]: value } }));
    };

    const handleAddTransaction = async () => {
        if (!txnData.amount || Number(txnData.amount) === 0) return alert("Enter a valid amount");
        setSavingTxn(true);
        try {
            // Force amount to be positive before sending
            const sanitizedData = { ...txnData, amount: Math.abs(Number(txnData.amount)) };
            await addEmployeeTransaction(id, sanitizedData);
            setTxnData({ ...txnData, amount: '', description: '' });
            fetchEmployeeDetails();
        } catch (error) {
            alert("Failed to add transaction");
        } finally {
            setSavingTxn(false);
        }
    };

    if (loading) return <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;
    if (!employee) return null;

    return (
        <div className="bg-gray-50 p-2 md:p-3 h-full flex flex-col overflow-hidden">

            {/* --- TOP HEADER --- */}
            <div className="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm border mb-3 shrink-0">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={() => navigate('/employee')} className="h-8 w-8 hover:bg-gray-100">
                        <ArrowLeft className="h-5 w-5 text-gray-600" />
                    </Button>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800 leading-none">{employee.name}</h2>
                        <p className="text-xs text-gray-500 mt-1">{employee.role} | {employee.phone}</p>
                    </div>
                </div>

                <div className="text-right flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-600 hidden sm:inline">Khata Balance:</span>
                    {/* LOGIC UPDATED: Negative balance means Admin's cash went out -> Advance/Udhar (RED) */}
                    {employee.outstandingBalance < 0 ? (
                        <Badge className="bg-red-100 text-red-700 hover:bg-red-200 text-sm px-3 py-1">Udhar / Advance Given: ₹{Math.abs(employee.outstandingBalance)}</Badge>
                    ) : employee.outstandingBalance > 0 ? (
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-200 text-sm px-3 py-1">Admin Ke Paas Jama: ₹{employee.outstandingBalance}</Badge>
                    ) : (
                        <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-200 text-sm px-3 py-1">Settled: ₹0</Badge>
                    )}
                </div>
            </div>

            {/* --- MAIN CONTENT (Grid Split) --- */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 overflow-hidden">

                {/* LEFT: Employee Data */}
                <Card className="lg:col-span-4 h-full flex flex-col shadow-sm border min-h-0 overflow-hidden">
                    <CardHeader className="bg-slate-50 border-b py-3 px-4 flex flex-row items-center gap-2 shrink-0">
                        <User className="h-5 w-5 text-blue-600" />
                        <CardTitle className="text-md font-semibold text-blue-800">Employee Master Data</CardTitle>
                    </CardHeader>

                    <CardContent className="p-4 overflow-y-auto flex-1 custom-scrollbar space-y-6">

                        {/* Personal Details */}
                        <div className="space-y-3">
                            <h4 className="text-sm font-bold text-gray-700 border-b pb-1">Personal Details</h4>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1 col-span-2">
                                    <Label className="text-xs text-gray-500">Full Name</Label>
                                    <Input className="h-8 text-sm" value={profileData.name} onChange={e => setProfileData({ ...profileData, name: e.target.value })} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs text-gray-500">Father's Name</Label>
                                    <Input className="h-8 text-sm" value={profileData.fatherName} onChange={e => setProfileData({ ...profileData, fatherName: e.target.value })} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs text-gray-500">Age & Gender</Label>
                                    <div className="flex gap-1">
                                        <Input className="h-8 text-sm w-12 text-center px-1" type="number" value={profileData.age} onChange={e => setProfileData({ ...profileData, age: e.target.value })} placeholder="Age" />
                                        <select className="flex h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                                            value={profileData.gender} onChange={e => setProfileData({ ...profileData, gender: e.target.value })}>
                                            <option value="">Sex</option><option value="Male">M</option><option value="Female">F</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-1 col-span-2">
                                    <Label className="text-xs text-gray-500">Phone & Email</Label>
                                    <div className="flex gap-2">
                                        <Input className="h-8 text-sm w-1/2" value={profileData.phone} onChange={e => setProfileData({ ...profileData, phone: e.target.value })} />
                                        <Input className="h-8 text-sm w-1/2" value={profileData.email} onChange={e => setProfileData({ ...profileData, email: e.target.value })} placeholder="Email" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Address Info */}
                        <div className="space-y-3">
                            <h4 className="text-sm font-bold text-gray-700 border-b pb-1">Address Info</h4>
                            <div className="space-y-2">
                                <Input className="h-8 text-sm" value={profileData.address} onChange={e => setProfileData({ ...profileData, address: e.target.value })} placeholder="Primary Address" />
                                <div className="grid grid-cols-3 gap-2">
                                    <Input className="h-8 text-sm" value={profileData.city} onChange={e => setProfileData({ ...profileData, city: e.target.value })} placeholder="City" />
                                    <Input className="h-8 text-sm" value={profileData.state} onChange={e => setProfileData({ ...profileData, state: e.target.value })} placeholder="State" />
                                    <Input className="h-8 text-sm" value={profileData.pinCode} onChange={e => setProfileData({ ...profileData, pinCode: e.target.value })} placeholder="PIN" />
                                </div>
                            </div>
                        </div>

                        {/* Emergency Contact */}
                        <div className="space-y-3">
                            <h4 className="text-sm font-bold text-red-700 border-b border-red-200 pb-1">Emergency Contact</h4>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1 col-span-2">
                                    <Input className="h-8 text-sm" value={profileData.referenceName} onChange={e => setProfileData({ ...profileData, referenceName: e.target.value })} placeholder="Reference Name" />
                                </div>
                                <Input className="h-8 text-sm" value={profileData.referencePhone} onChange={e => setProfileData({ ...profileData, referencePhone: e.target.value })} placeholder="Phone" />
                                <Input className="h-8 text-sm" value={profileData.referenceRelation} onChange={e => setProfileData({ ...profileData, referenceRelation: e.target.value })} placeholder="Relation" />
                            </div>
                        </div>

                        {/* KYC & Bank */}
                        <div className="space-y-3 bg-blue-50/50 p-2 rounded-md border border-blue-100">
                            <div className="flex justify-between items-center border-b border-blue-200 pb-1">
                                <h4 className="text-sm font-bold text-blue-800 flex items-center gap-1"><ShieldCheck className="h-4 w-4" /> KYC & Bank</h4>
                                <select className="h-6 rounded border bg-white text-xs px-1 font-semibold" value={profileData.kyc.status} onChange={e => handleKycChange('status', e.target.value)}>
                                    <option value="Pending"> Pending</option>
                                    <option value="Verified"> Verified</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-xs text-gray-500">Aadhar Number</Label>
                                    <Input className="h-8 text-sm" value={profileData.kyc.aadharNumber} onChange={e => handleKycChange('aadharNumber', e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs text-gray-500">PAN Number</Label>
                                    <Input className="h-8 text-sm uppercase" value={profileData.kyc.panNumber} onChange={e => handleKycChange('panNumber', e.target.value.toUpperCase())} />
                                </div>
                                <div className="space-y-1 col-span-2 mt-2 border-t pt-2">
                                    <Label className="text-xs text-gray-500">Bank Name</Label>
                                    <Input className="h-8 text-sm" value={profileData.kyc.bankName} onChange={e => handleKycChange('bankName', e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs text-gray-500">A/C Number</Label>
                                    <Input className="h-8 text-sm" value={profileData.kyc.accountNumber} onChange={e => handleKycChange('accountNumber', e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs text-gray-500">IFSC</Label>
                                    <Input className="h-8 text-sm uppercase" value={profileData.kyc.ifscCode} onChange={e => handleKycChange('ifscCode', e.target.value.toUpperCase())} />
                                </div>
                            </div>
                        </div>

                    </CardContent>

                    <div className="p-3 border-t bg-white shrink-0">
                        <Button onClick={handleUpdateProfile} disabled={savingProfile} className="w-full bg-slate-800 hover:bg-slate-900 h-10">
                            {savingProfile ? <Loader2 className="animate-spin h-4 w-4" /> : "Save All Details"}
                        </Button>
                    </div>
                </Card>

                {/* RIGHT: Khata (Ledger) */}
                <Card className="lg:col-span-8 flex flex-col h-full shadow-sm border overflow-hidden min-h-0">
                    <CardHeader className="bg-slate-50 border-b py-3 px-4 flex flex-row items-center gap-2 shrink-0">
                        <Wallet className="h-5 w-5 text-green-600" />
                        <CardTitle className="text-md font-semibold text-green-800">Financial Ledger (Khata)</CardTitle>
                    </CardHeader>

                    <CardContent className="flex-1 flex flex-col p-3 overflow-hidden">

                        {/* Add New Transaction Form */}
                        <div className="bg-gray-100 p-3 rounded-lg border border-gray-200 mb-3 flex flex-col sm:flex-row gap-2 items-end shrink-0">
                            <div className="w-full sm:w-[130px] space-y-1">
                                <Label className="text-xs text-gray-600">Date & Time</Label>
                                <Input type="datetime-local" className="h-9 text-sm bg-white" value={txnData.date} onChange={e => setTxnData({ ...txnData, date: e.target.value })} />
                            </div>
                            <div className="w-full sm:w-[160px] space-y-1">
                                <Label className="text-xs text-gray-600">Entry Type</Label>
                                <select
                                    className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none"
                                    value={txnData.type}
                                    onChange={(e) => setTxnData({ ...txnData, type: e.target.value })}
                                >
                                    <option value="Advance Given">Advance Given</option>
                                    <option value="Salary Paid">Salary Paid</option>
                                    <option value="Deduction">Deduction (Cut)</option>
                                    <option value="Deposit with Admin">Deposit with Admin</option> {/* NAYA OPTION */}
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div className="w-full sm:w-[130px] space-y-1">
                                <Label className="text-xs text-gray-600">Amount (₹)</Label>
                                <Input type="number" className="h-9 text-sm bg-white" placeholder="0.00" value={txnData.amount} onChange={e => setTxnData({ ...txnData, amount: e.target.value })} />
                            </div>
                            <div className="w-full sm:flex-1 space-y-1">
                                <Label className="text-xs text-gray-600">Note / Reason</Label>
                                <Input className="h-9 text-sm bg-white" placeholder="e.g. For festival" value={txnData.description} onChange={e => setTxnData({ ...txnData, description: e.target.value })} />
                            </div>
                            <Button onClick={handleAddTransaction} disabled={savingTxn} className="w-full sm:w-auto bg-green-600 hover:bg-green-700 h-9">
                                {savingTxn ? <Loader2 className="animate-spin h-4 w-4" /> : <><Plus className="h-4 w-4 mr-1" /> Add</>}
                            </Button>
                        </div>

                        {/* Transaction History Table */}
                        <div className="flex items-center gap-1 mb-2 shrink-0">
                            <History className="h-4 w-4 text-gray-500" />
                            <span className="text-sm font-semibold text-gray-600">Transaction History</span>
                        </div>
                        <div className="border rounded-md flex-1 overflow-auto bg-white custom-scrollbar">
                            <Table>
                                <TableHeader className="bg-gray-50 sticky top-0 z-10 shadow-sm">
                                    <TableRow>
                                        <TableHead className="whitespace-nowrap py-2">Date & Time</TableHead>
                                        <TableHead className="whitespace-nowrap py-2">Type</TableHead>
                                        <TableHead className="whitespace-nowrap py-2">Description</TableHead>
                                        <TableHead className="whitespace-nowrap py-2 text-right">Amount (₹)</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {employee.transactions && employee.transactions.length > 0 ? (
                                        [...employee.transactions].reverse().map((txn, index) => (
                                            <TableRow key={index} className="hover:bg-gray-50">
                                                <TableCell className="text-xs font-medium whitespace-nowrap text-gray-700 py-2">
                                                    {formatDateTime(txn.date)}
                                                </TableCell>
                                                <TableCell className="text-sm whitespace-nowrap py-2">
                                                    <Badge variant="outline" className={
                                                        txn.type === 'Advance Given' || txn.type === 'Salary Paid' ? 'bg-red-50 text-red-700 border-red-200' :
                                                            // txn.type === 'Deduction' ? 'bg-green-50 text-green-700 border-green-200' :
                                                            txn.type === 'Deduction' || txn.type === 'Deposit with Admin' ? 'bg-green-50 text-green-700 border-green-200' :
                                                                'bg-gray-50 text-gray-700 border-gray-200'
                                                    }>
                                                        {txn.type}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-sm text-gray-700 py-2">{txn.description || '-'}</TableCell>
                                                <TableCell className={`text-sm font-semibold text-right py-2 ${txn.type === 'Advance Given' || txn.type === 'Salary Paid' ? 'text-red-600' :
                                                        // txn.type === 'Deduction' ? 'text-green-600' : 'text-gray-600'
                                                        txn.type === 'Deduction' || txn.type === 'Deposit with Admin' ? 'text-green-600' : 'text-gray-600'
                                                    }`}>
                                                    {/* DOUBLE MINUS FIX*/}
                                                    {/* {txn.type === 'Advance Given' || txn.type === 'Salary Paid' ? '- ' : txn.type === 'Deduction' ? '+ ' : ''}₹{Math.abs(txn.amount)} */}
                                                    {txn.type === 'Advance Given' || txn.type === 'Salary Paid' ? '- ' :
                                                        txn.type === 'Deduction' || txn.type === 'Deposit with Admin' ? '+ ' : ''}₹{Math.abs(txn.amount)}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={4} className="h-24 text-center text-gray-500 text-sm">
                                                No transactions found. Khata is clean!
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                    </CardContent>
                </Card>

            </div>
        </div>
    );
};

export default EmployeeProfile;