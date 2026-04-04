import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { setupBusiness } from '../services/api';
import { Building2, Palette, Briefcase, Loader2, AlertCircle } from 'lucide-react';

const Onboarding = () => {
    const { checkAuthStatus } = useAuth(); // for refreshing the user data in context after onboarding is complete
    const navigate = useNavigate();
    
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    
    // Form State
    const [formData, setFormData] = useState({
        name: '',
        industry: 'Hospital', // Default option
        primaryColor: '#16a34a' // Default Green
    });

    const industries = [
        'Hospital', 'Clothing', 'Grocery', 'Mall', 
        'Jewellery', 'Hotel', 'Tent House', 'Home Care', 'Education'
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // send the business details to the backend to save in the database
            await setupBusiness(formData);
            
            // after successful onboarding, fetch the updated user data (with business details) and update the context
            await checkAuthStatus();
            
            // after onboarding is done, navigate to the dashboard
            navigate('/');
        } catch (err) {
            setError(err.message || 'Failed to setup business. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                    Welcome to S.K. Fishnet! 🎉
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                    Let's set up your business workspace in just a few steps.
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-100">
                    
                    {error && (
                        <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start">
                            <AlertCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0" />
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    )}

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {/* Business Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Business/Company Name</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Building2 className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className="focus:ring-green-500 focus:border-green-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
                                    placeholder="e.g. City Hospital, Sharma Grocery"
                                />
                            </div>
                        </div>

                        {/* Industry Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Industry / Sector</label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Briefcase className="h-5 w-5 text-gray-400" />
                                </div>
                                <select
                                    value={formData.industry}
                                    onChange={(e) => setFormData({...formData, industry: e.target.value})}
                                    className="focus:ring-green-500 focus:border-green-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border bg-white"
                                >
                                    {industries.map(ind => (
                                        <option key={ind} value={ind}>{ind}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Theme Color */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Brand Color (Theme)</label>
                            <div className="flex items-center gap-4">
                                <div className="relative rounded-md shadow-sm flex-1">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Palette className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        readOnly
                                        value={formData.primaryColor}
                                        className="block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border bg-gray-50"
                                    />
                                </div>
                                <input 
                                    type="color" 
                                    value={formData.primaryColor}
                                    onChange={(e) => setFormData({...formData, primaryColor: e.target.value})}
                                    className="h-10 w-14 p-1 rounded border border-gray-300 cursor-pointer"
                                />
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-70 transition-colors"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
                                        Setting up your workspace...
                                    </>
                                ) : (
                                    'Save & Go to Dashboard'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;