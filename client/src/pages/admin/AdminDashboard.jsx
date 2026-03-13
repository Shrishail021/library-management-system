import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosInstance';
import { AuthContext } from '../../context/AuthContext';
import { Users, BookOpen, Activity, ArrowRight, TrendingUp } from 'lucide-react';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState({
        totalBooks: 0,
        students: 0,
        borrows: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [booksRes, studentsRes, borrowsRes] = await Promise.all([
                    api.get('/books'),
                    api.get('/users'),
                    api.get('/borrow/all')
                ]);
                setStats({
                    totalBooks: booksRes.data.length,
                    students: studentsRes.data.length,
                    borrows: borrowsRes.data.length
                });
            } catch (err) {
                console.error('Failed to load stats');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const statCards = [
        { name: 'Total Books in System', stat: stats.totalBooks, icon: BookOpen, href: '/admin/books', color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { name: 'Registered Students', stat: stats.students, icon: Users, href: '/admin/students', color: 'text-amber-600', bg: 'bg-amber-50' },
        { name: 'Total Borrow Records', stat: stats.borrows, icon: Activity, href: '/admin/borrows', color: 'text-emerald-600', bg: 'bg-emerald-50' },
    ];

    return (
        <div className="space-y-8">
            <div className="border-b border-slate-200 pb-5 pt-2">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                    <TrendingUp className="h-8 w-8 text-indigo-600" />
                    Admin Command Center
                </h2>
                <p className="mt-2 text-sm text-slate-500">Welcome, {user?.name}. Here is a high-level overview of the library's statistics.</p>
            </div>

            {loading ? (
                 <div className="flex h-64 items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
                 </div>
            ) : (
                <>
                    <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {statCards.map((item) => (
                            <div key={item.name} className="relative overflow-hidden rounded-3xl bg-white px-6 py-8 shadow-sm ring-1 ring-slate-200 hover:shadow-lg transition-all transform hover:-translate-y-1 group">
                                <dt>
                                    <div className={`absolute rounded-2xl ${item.bg} p-4 mt-1`}>
                                        <item.icon className={`h-8 w-8 ${item.color}`} aria-hidden="true" />
                                    </div>
                                    <p className="ml-20 truncate text-sm font-semibold text-slate-500">{item.name}</p>
                                </dt>
                                <dd className="ml-20 flex items-baseline pb-6 sm:pb-7">
                                    <p className="text-4xl font-black text-slate-900 tracking-tight">{item.stat}</p>
                                    <div className="absolute inset-x-0 bottom-0 bg-slate-50 px-6 py-4 border-t border-slate-100">
                                        <div className="text-sm">
                                            <Link to={item.href} className="font-semibold text-indigo-600 hover:text-indigo-500 flex items-center justify-between group-hover:pl-1 transition-all">
                                                View all details <ArrowRight size={16} className="text-indigo-400 group-hover:text-indigo-600" />
                                            </Link>
                                        </div>
                                    </div>
                                </dd>
                            </div>
                        ))}
                    </dl>

                    {/* Quick Actions Area */}
                    <div className="mt-12">
                        <h3 className="text-lg font-bold text-slate-900 mb-6">Quick Actions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Link to="/admin/books" className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-indigo-600 transition-colors">
                                <div className="rounded-xl bg-indigo-50 p-3 flex-shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors text-indigo-600">
                                    <BookOpen className="h-6 w-6" />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-slate-900">Manage Inventory</h4>
                                    <p className="text-sm text-slate-500 mt-1">Add new books, update covers, or remove lost items.</p>
                                </div>
                            </Link>

                            <Link to="/admin/borrows" className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-indigo-600 transition-colors">
                                <div className="rounded-xl bg-indigo-50 p-3 flex-shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors text-indigo-600">
                                    <Activity className="h-6 w-6" />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-slate-900">Audit Borrow Records</h4>
                                    <p className="text-sm text-slate-500 mt-1">Review all active and historical book circulations.</p>
                                </div>
                            </Link>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default AdminDashboard;
