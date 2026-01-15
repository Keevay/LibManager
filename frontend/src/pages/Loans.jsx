import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Trash2, Calendar, User, Book, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import LoanModal from '../components/LoanModal';

const Loans = () => {
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchLoans = async () => {
        try {
            const response = await api.get('/loans');
            setLoans(response.data);
        } catch (error) {
            console.error("Failed to fetch loans", error);
            toast.error('Failed to load loans');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLoans();
    }, []);

    const handleReturn = async (id) => {
        if (window.confirm('Mark this book as returned?')) {
            try {
                await api.delete(`/loans/${id}`);
                setLoans(loans.filter(loan => loan.id !== id));
                toast.success('Book returned successfully');
            } catch (error) {
                toast.error('Failed to return book');
            }
        }
    };

    const handleSave = async (loanData) => {
        try {
            const response = await api.post('/loans', loanData);
            setLoans([...loans, response.data]);
            toast.success('Loan issued successfully');
            setIsModalOpen(false);
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to issue loan');
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getDaysRemaining = (endDate) => {
        const today = new Date();
        const end = new Date(endDate);
        const diffTime = end - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Active Loans</h1>
                    <p className="text-gray-500">Track borrowed books</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchLoans}
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Refresh"
                    >
                        <RefreshCw className="h-5 w-5" />
                    </button>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        Issue New Loan
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Book & User
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Loan Period
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-10 text-center text-gray-500">
                                        Loading loans...
                                    </td>
                                </tr>
                            ) : loans.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-10 text-center text-gray-500">
                                        No active loans
                                    </td>
                                </tr>
                            ) : (
                                loans.map((loan) => {
                                    const daysLeft = getDaysRemaining(loan.endDate);
                                    const isOverdue = daysLeft < 0;

                                    return (
                                        <tr key={loan.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex flex-col">
                                                    <div className="flex items-center text-sm font-medium text-indigo-600 mb-1">
                                                        <Book className="h-4 w-4 mr-1" />
                                                        {loan.bookTitle}
                                                    </div>
                                                    <div className="flex items-center text-sm text-gray-500">
                                                        <User className="h-4 w-4 mr-1" />
                                                        {loan.userName || `User #${loan.userId}`}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                <div className="flex flex-col">
                                                    <span className="flex items-center">
                                                        <span className="w-16 text-xs text-gray-400">Issued:</span>
                                                        {formatDate(loan.startDate)}
                                                    </span>
                                                    <span className="flex items-center">
                                                        <span className="w-16 text-xs text-gray-400">Due:</span>
                                                        {formatDate(loan.endDate)}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${isOverdue
                                                        ? 'bg-red-100 text-red-800'
                                                        : 'bg-green-100 text-green-800'
                                                    }`}>
                                                    {isOverdue ? `Overdue (${Math.abs(daysLeft)} days)` : `${daysLeft} days left`}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => handleReturn(loan.id)}
                                                    className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1 rounded-md transition-colors"
                                                >
                                                    Return Book
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <LoanModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
            />
        </div>
    );
};

export default Loans;
