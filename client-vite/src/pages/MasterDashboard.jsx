import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAllClients, createClient, deleteClient } from '../services/api';
import { Loader2, Plus, Building2, Mail, Lock, LogOut, X, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MIN_PASSWORD_LENGTH = 6;

const MasterDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // New Client Form State
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [formLoading, setFormLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchClients = async () => {
        try {
            setLoading(true);
            const data = await getAllClients();
            setClients(data);
        } catch (err) {
            console.error("Failed to fetch clients", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClients();
    }, []);

    const handleOpenModal = () => {
        setError('');
        setFormData({ name: '', email: '', password: '' });
        setIsModalOpen(true);
    };

    const handleCreateClient = async (e) => {
        e.preventDefault();
        setError('');

        const trimmedName = formData.name.trim();
        const trimmedEmail = formData.email.trim();
        const password = formData.password;

        if (!trimmedName || !trimmedEmail) {
            setError('Owner name and email are required.');
            return;
        }

        if (password.length < MIN_PASSWORD_LENGTH) {
            setError(`Temporary password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
            return;
        }

        setFormLoading(true);
        try {
            await createClient({
                name: trimmedName,
                email: trimmedEmail,
                password
            });
            setIsModalOpen(false);
            setFormData({ name: '', email: '', password: '' });
            fetchClients();
        } catch (err) {
            setError(err.message || 'Failed to create client');
        } finally {
            setFormLoading(false);
        }
    };

    // NAYA FUNCTION: Handle Delete
    const handleDeleteClient = async (businessId, businessName) => {
        const confirmDelete = window.confirm(`WARNING: Are you sure you want to permanently delete "${businessName}" and ALL their invoices, employees, and data? This CANNOT be undone!`);

        if (confirmDelete) {
            try {
                await deleteClient(businessId);
                fetchClients(); // Refresh table after delete
            } catch (err) {
                alert("Failed to delete client: " + err.message);
            }
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-gray-900 text-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <h1 className="text-xl font-black tracking-widest text-green-400">S.K. FISHNET <span className="text-gray-400 font-normal text-sm ml-2">| Global Control Center</span></h1>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-300">Welcome, {user?.name || 'Boss'}</span>
                        <button onClick={handleLogout} className="text-gray-300 hover:text-red-400 transition flex items-center gap-1">
                            <LogOut className="h-4 w-4" /> Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Registered Businesses</h2>
                        <p className="text-sm text-gray-500">Manage all your SaaS clients from here.</p>
                    </div>
                    <button
                        onClick={handleOpenModal}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition"
                    >
                        <Plus className="h-4 w-4" /> Add New Client
                    </button>
                </div>

                <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <Loader2 className="h-8 w-8 animate-spin text-green-600" />
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Business Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Owner / Email</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Industry</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {clients.length === 0 ? (
                                        <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No clients registered yet. Click 'Add New Client' to start.</td></tr>
                                    ) : (
                                        clients.map((client) => (
                                            <tr key={client._id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="h-8 w-8 rounded bg-gray-100 flex items-center justify-center mr-3 border" style={{ borderColor: client.theme?.primaryColor || '#ddd' }}>
                                                            <Building2 className="h-4 w-4" style={{ color: client.theme?.primaryColor || '#666' }} />
                                                        </div>
                                                        <div className="font-medium text-gray-900">{client.name}</div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{client.ownerName}</div>
                                                    <div className="text-sm text-gray-500">{client.ownerEmail}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                        {client.industry}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${client.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                        {client.status || 'Active'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                                                    <button
                                                        onClick={() => handleDeleteClient(client._id, client.name)}
                                                        className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded transition"
                                                        title="Delete Client & All Data"
                                                    >
                                                        <Trash2 className="h-5 w-5" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-900">Register New Client</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-500">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="p-6">
                            {error && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded border border-red-200">{error}</div>}
                            <form onSubmit={handleCreateClient} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Owner's Name</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Building2 className="h-4 w-4 text-gray-400" /></div>
                                        <input required type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="pl-10 w-full border border-gray-300 rounded-md py-2 px-3 focus:ring-green-500 focus:border-green-500 text-sm" placeholder="e.g. Rahul Sharma" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address (For Login)</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Mail className="h-4 w-4 text-gray-400" /></div>
                                        <input required type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="pl-10 w-full border border-gray-300 rounded-md py-2 px-3 focus:ring-green-500 focus:border-green-500 text-field text-sm" placeholder="client@example.com" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Temporary Password</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Lock className="h-4 w-4 text-gray-400" /></div>
                                        <input
                                            required
                                            type="text"
                                            minLength={MIN_PASSWORD_LENGTH}
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            className="pl-10 w-full border border-gray-300 rounded-md py-2 px-3 focus:ring-green-500 focus:border-green-500 text-sm"
                                            placeholder="Minimum 6 characters (e.g. pass1234)"
                                        />
                                    </div>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Must be at least {MIN_PASSWORD_LENGTH} characters. Client will use this to login for the first time.
                                    </p>
                                </div>
                                <div className="mt-6 flex gap-3">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 bg-white border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 transition">Cancel</button>
                                    <button type="submit" disabled={formLoading} className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition flex justify-center items-center">
                                        {formLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Create Account'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MasterDashboard;
