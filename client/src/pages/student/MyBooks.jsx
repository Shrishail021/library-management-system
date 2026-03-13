import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axiosInstance';
import { BookOpen, Calendar, ArrowUpRight, AlertCircle, Clock } from 'lucide-react';

const MyBooks = () => {
    const [activeBorrows, setActiveBorrows] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchMyBorrows = async () => {
        setLoading(true);
        try {
            const res = await api.get('/borrow/my');
            setActiveBorrows(res.data.filter(b => b.status === 'borrowed'));
        } catch (err) {
            toast.error('Failed to load your books');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyBorrows();
    }, []);

    const handleReturn = async (borrowId) => {
        try {
            await api.put(`/borrow/${borrowId}/return`);
            toast.success('Book returned successfully! Thanks! 👋');
            fetchMyBorrows();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to return book');
        }
    };

    return (
        <div className="space-y-8">
            <div className="border-b border-slate-200 pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">My Shelf</h2>
                    <p className="mt-2 text-sm text-slate-500">Manage the books you are currently reading and track their due dates.</p>
                </div>
                <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-xl font-medium text-sm shadow-sm ring-1 ring-indigo-700/10">
                    <BookOpen className="h-4 w-4" />
                    {activeBorrows.length} Active {activeBorrows.length === 1 ? 'Borrow' : 'Borrows'}
                </div>
            </div>

            {loading ? (
                 <div className="flex h-64 items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
                 </div>
            ) : activeBorrows.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white/50 px-6 py-20 text-center backdrop-blur-sm">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
                        <BookOpen className="h-10 w-10 text-slate-400" />
                    </div>
                    <h3 className="mt-6 text-base font-semibold text-slate-900">Your shelf is empty</h3>
                    <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">You haven't borrowed any books or have returned them all. Time to find a new adventure!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                    {activeBorrows.map((b) => {
                        const dueDate = new Date(b.due_date);
                        const isOverdue = dueDate < new Date();
                        const borrowDate = new Date(b.borrow_date);

                        return (
                            <div key={b.id} className={`bg-white p-6 rounded-3xl shadow-sm border flex flex-col transition-all hover:shadow-md ${isOverdue ? 'border-red-200 ring-1 ring-red-100' : 'border-slate-200'}`}>
                                <div className="flex gap-5 mb-5">
                                    <div className="h-28 w-20 flex-shrink-0 rounded-lg bg-slate-100 object-cover shadow-sm ring-1 ring-slate-900/5 overflow-hidden">
                                        {b.cover_url ? (
                                            <img src={b.cover_url} alt="Cover" className="h-full w-full object-cover" />
                                        ) : (
                                            <div className="h-full w-full flex items-center justify-center bg-slate-50 text-[10px] text-slate-400">No Cover</div>
                                        )}
                                    </div>
                                    <div className="flex flex-col justify-center min-w-0">
                                        <h4 className="font-bold text-lg text-slate-900 leading-tight mb-1" title={b.title}>{b.title}</h4>
                                        <p className="text-sm text-slate-500 font-medium truncate">{b.author}</p>
                                        
                                        {isOverdue && (
                                            <span className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-red-50 px-2 py-1 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-600/10 w-fit">
                                                <AlertCircle size={14} /> Overdue
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="bg-slate-50 rounded-2xl p-4 mb-6 space-y-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-500 flex items-center gap-1.5"><Calendar size={14} /> Borrowed On</span>
                                        <span className="font-medium text-slate-900">{borrowDate.toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className={`flex items-center gap-1.5 ${isOverdue ? 'text-red-500 font-medium' : 'text-slate-500'}`}>
                                            <Clock size={14} /> Due Date
                                        </span>
                                        <span className={`font-semibold ${isOverdue ? 'text-red-600' : 'text-slate-900'}`}>{dueDate.toLocaleDateString()}</span>
                                    </div>
                                </div>

                                <div className="mt-auto pt-2">
                                    <button
                                        onClick={() => handleReturn(b.id)}
                                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 shadow-sm ring-1 ring-inset ring-indigo-200 hover:bg-indigo-100 hover:text-indigo-800 transition-all"
                                    >
                                        Return Book <ArrowUpRight size={16} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default MyBooks;
