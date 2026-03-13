import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axiosInstance';
import { Activity, Clock } from 'lucide-react';

const BorrowRecords = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecords = async () => {
            setLoading(true);
            try {
                const res = await api.get('/borrow/all');
                setRecords(res.data);
            } catch (err) {
                toast.error('Failed to load borrow records');
            } finally {
                setLoading(false);
            }
        };
        fetchRecords();
    }, []);

    return (
        <div className="space-y-8">
            <div className="border-b border-slate-200 pb-5">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
                    <Activity className="h-8 w-8 text-indigo-600" />
                    Global Borrow Records
                </h1>
                <p className="mt-2 text-sm text-slate-500">A comprehensive audit log of all current and historical book circulation across all students.</p>
            </div>

            {loading ? (
                 <div className="flex h-64 items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
                 </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50/80">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Student Profile</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Book Information</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Checkout Date</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Due / Returned</th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {records.map((record) => {
                                    const isBorrowed = record.status === 'borrowed';
                                    const isReturned = record.status === 'returned';
                                    const isOverdue = isBorrowed && new Date(record.due_date) < new Date();

                                    return (
                                        <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="whitespace-nowrap px-6 py-5">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-900 text-sm">{record.user_name}</span>
                                                    <span className="text-xs text-slate-500 mt-0.5">{record.user_email}</span>
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-5">
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-indigo-700 text-sm">{record.book_title}</span>
                                                    <span className="text-xs text-slate-500 mt-0.5">ID: #{String(record.book_id).padStart(4, '0')}</span>
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-600 font-medium">
                                                {new Date(record.borrow_date).toLocaleDateString()}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-5 text-sm">
                                                {isBorrowed ? (
                                                    <span className="flex items-center gap-1.5 font-medium text-slate-600">
                                                        <Clock size={14} className={isOverdue ? 'text-red-500' : 'text-slate-400'}/>
                                                        <span className={isOverdue ? 'text-red-600 font-bold' : ''}>
                                                            {new Date(record.due_date).toLocaleDateString()}
                                                        </span>
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-500">
                                                        {record.return_date ? new Date(record.return_date).toLocaleDateString() : 'N/A'}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-5 text-right">
                                                <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${
                                                    isOverdue ? 'bg-red-50 text-red-700 ring-red-600/20' :
                                                    isBorrowed ? 'bg-amber-50 text-amber-700 ring-amber-600/20' : 
                                                    'bg-green-50 text-green-700 ring-green-600/20'
                                                }`}>
                                                    {isOverdue ? 'Overdue' : record.status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {records.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="whitespace-nowrap px-6 py-16 text-sm text-slate-500 text-center bg-slate-50/50">
                                            No circulation records found in the system.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BorrowRecords;
