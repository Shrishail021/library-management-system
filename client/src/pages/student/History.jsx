import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axiosInstance';
import { History as HistoryIcon, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

const History = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            setLoading(true);
            try {
                const res = await api.get('/borrow/my');
                setHistory(res.data);
            } catch (err) {
                toast.error('Failed to load borrow history');
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    return (
        <div className="space-y-8">
            <div className="border-b border-slate-200 pb-5">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
                    <HistoryIcon className="h-8 w-8 text-indigo-600" />
                    Borrowing History
                </h2>
                <p className="mt-2 text-sm text-slate-500">A complete log of every book you've checked out from the library.</p>
            </div>

            {loading ? (
                 <div className="flex h-64 items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
                 </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Book Information</th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Checkout Date</th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Returned Date</th>
                                    <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {history.map((record) => {
                                    const isReturned = record.status === 'returned';
                                    const isBorrowed = record.status === 'borrowed';
                                    
                                    return (
                                        <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="whitespace-nowrap px-6 py-5">
                                                <div className="flex items-center gap-4">
                                                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-600/10">
                                                        {isReturned ? <ArrowDownCircle size={20} /> : <ArrowUpCircle size={20} />}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-900 text-sm">{record.title}</div>
                                                        <div className="text-slate-500 text-xs mt-0.5">{record.author}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-5 text-sm font-medium text-slate-600">
                                                {new Date(record.borrow_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
                                                {record.return_date 
                                                    ? new Date(record.return_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) 
                                                    : <span className="text-slate-400 italic">Pending...</span>}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-5 text-sm text-right">
                                                <span className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${
                                                        isReturned ? 'bg-green-50 text-green-700 ring-green-600/20' :
                                                        isBorrowed ? 'bg-amber-50 text-amber-700 ring-amber-600/20' :
                                                        'bg-red-50 text-red-700 ring-red-600/10'
                                                    }`}>
                                                    {isReturned ? 'Returned' : isBorrowed ? 'Checked Out' : record.status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {history.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="whitespace-nowrap px-6 py-16 text-sm text-slate-500 text-center bg-slate-50/50">
                                            <HistoryIcon className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                                            You haven't checked out any books yet.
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

export default History;
