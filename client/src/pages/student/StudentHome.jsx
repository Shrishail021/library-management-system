import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosInstance';
import { AuthContext } from '../../context/AuthContext';
import { BookOpen, Calendar, Clock, Sparkles, ChevronRight } from 'lucide-react';

const StudentHome = () => {
    const { user } = useContext(AuthContext);
    const [recommendations, setRecommendations] = useState([]);
    const [activeBorrows, setActiveBorrows] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [recRes, borrowsRes] = await Promise.all([
                    api.get('/books/recommendations'),
                    api.get('/borrow/my')
                ]);
                setRecommendations(recRes.data);
                setActiveBorrows(borrowsRes.data.filter(b => b.status === 'borrowed'));
            } catch (err) {
                console.error('Failed to fetch dashboard data');
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* Welcome Hero Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-600 px-8 py-12 shadow-2xl sm:px-12">
                <div className="absolute top-0 right-0 -mr-20 -mt-20 opacity-20">
                    <BookOpen size={200} className="text-white transform rotate-12" />
                </div>
                <div className="relative z-10 max-w-2xl">
                    <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-5xl">
                        Welcome back,<br /><span className="text-indigo-200">{user?.name}</span>
                    </h1>
                    <p className="mt-4 text-lg text-indigo-100 max-w-xl">
                        Ready to dive into your next great read? Explore the catalog or jump back into what you're currently reading.
                    </p>
                    <div className="mt-8 flex gap-4">
                        <Link to="/student/catalog" className="inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-900 shadow-sm hover:bg-indigo-50 transition-colors">
                            Explore Catalog
                        </Link>
                    </div>
                </div>
            </div>

            {/* Currently Reading Section */}
            <div>
                <div className="flex items-center justify-between mb-6 border-b border-slate-200 pb-4">
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                        <Clock className="h-6 w-6 text-indigo-600" />
                        Currently Reading ({activeBorrows.length})
                    </h2>
                    {activeBorrows.length > 0 && (
                        <Link to="/student/my-books" className="text-sm font-semibold text-indigo-600 hover:text-indigo-500 flex items-center">
                            View All <ChevronRight className="h-4 w-4 ml-1" />
                        </Link>
                    )}
                </div>

                {activeBorrows.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                        <BookOpen className="mx-auto h-12 w-12 text-slate-300" />
                        <h3 className="mt-4 text-sm font-semibold text-slate-900">No active books</h3>
                        <p className="mt-2 text-sm text-slate-500">You haven't borrowed any books right now. Head over to the catalog to find something interesting!</p>
                        <div className="mt-6">
                            <Link to="/student/catalog" className="inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500">
                                Browse Library
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {activeBorrows.map(b => {
                            const dueDate = new Date(b.due_date);
                            const isOverdue = dueDate < new Date();
                            
                            return (
                                <div key={b.id} className="group relative flex flex-col justify-between rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 hover:shadow-md transition-all">
                                    <div>
                                        <div className="flex items-center gap-x-4 mb-4">
                                            <div className="h-16 w-12 flex-none rounded bg-slate-100 object-cover ring-1 ring-slate-900/10 overflow-hidden">
                                                {b.cover_url ? <img src={b.cover_url} className="h-full w-full object-cover" /> : <div className="h-full w-full bg-slate-200"></div>}
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="truncate font-bold text-slate-900" title={b.title}>{b.title}</h3>
                                                <p className="truncate text-sm text-slate-500">{b.author}</p>
                                            </div>
                                        </div>
                                        <div className={`mt-4 flex items-center gap-x-2 text-sm ${isOverdue ? 'text-red-600 font-semibold' : 'text-slate-600'}`}>
                                            <Calendar className={`h-4 w-4 ${isOverdue ? 'text-red-500' : 'text-slate-400'}`} />
                                            Due: {dueDate.toLocaleDateString()}
                                            {isOverdue && <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/10 ml-auto">Overdue</span>}
                                        </div>
                                    </div>
                                    <Link to="/student/my-books" className="absolute inset-0 focus:outline-none"><span className="sr-only">View details</span></Link>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Recommendations Section */}
            <div>
                <div className="flex items-center justify-between mb-6 border-b border-slate-200 pb-4">
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                        <Sparkles className="h-6 w-6 text-amber-500" />
                        Recommended For You
                    </h2>
                </div>

                {recommendations.length === 0 ? (
                    <p className="text-slate-500 italic">No recommendations available right now. We'll find some soon!</p>
                ) : (
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {recommendations.map(book => (
                            <div key={book.id} className="group flex flex-col bg-white rounded-2xl shadow-sm ring-1 ring-slate-200 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                                <div className="h-56 w-full bg-slate-100 overflow-hidden relative">
                                    {book.cover_url ? (
                                        <img src={book.cover_url} alt={book.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center text-slate-400 bg-slate-100/50 backdrop-blur-sm">No Cover Available</div>
                                    )}
                                    <div className="absolute top-3 right-3">
                                        <span className="inline-flex items-center rounded-full bg-white/90 backdrop-blur px-2.5 py-1 text-xs font-semibold text-indigo-700 shadow-sm ring-1 ring-inset ring-slate-900/10">
                                            {book.genre || 'General'}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-1 flex-col justify-between p-5">
                                    <div>
                                        <h3 className="font-bold text-slate-900 line-clamp-1" title={book.title}>{book.title}</h3>
                                        <p className="mt-1 text-sm text-slate-500 line-clamp-1">{book.author}</p>
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                                        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                                            {book.available_copies} Available
                                        </span>
                                        <Link to="/student/catalog" className="text-sm font-semibold text-indigo-600 hover:text-indigo-500 flex items-center">
                                            Get it <ChevronRight className="h-4 w-4 ml-0.5" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentHome;
