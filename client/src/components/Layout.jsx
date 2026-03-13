import { useContext } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, LogOut, User as UserIcon, Settings, LayoutDashboard } from 'lucide-react';

const Layout = () => {
    const { user, logout } = useContext(AuthContext);

    if (!user) {
        // Fallback or unauthenticated wrapper.
        // Protected routes ensure we don't hit this inside the app, but just in case.
        return <Outlet />;
    }

    const isAdmin = user.role === 'admin';

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
            {/* Premium Header */}
            <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/70 border-b border-slate-200/50 shadow-sm">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between">
                        
                        {/* Logo & Brand */}
                        <div className="flex items-center gap-2">
                            <div className="bg-indigo-600 p-2 rounded-xl shadow-indigo-600/20 shadow-lg">
                                <BookOpen className="h-5 w-5 text-white" />
                            </div>
                            <Link to={isAdmin ? '/admin/dashboard' : '/student/home'} className="text-xl font-bold bg-gradient-to-r from-indigo-700 to-indigo-500 bg-clip-text text-transparent tracking-tight ml-1 hover:opacity-80 transition-opacity">
                                LMS Pro
                            </Link>
                        </div>

                        {/* Right side navigation & Profile */}
                        <div className="flex items-center gap-6">
                            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
                                {isAdmin ? (
                                    <>
                                        <Link to="/admin/dashboard" className="hover:text-indigo-600 transition-colors flex items-center gap-2"><LayoutDashboard size={16}/> Dashboard</Link>
                                        <Link to="/admin/books" className="hover:text-indigo-600 transition-colors flex items-center gap-2"><BookOpen size={16}/> Inventory</Link>
                                        <Link to="/admin/students" className="hover:text-indigo-600 transition-colors flex items-center gap-2"><UserIcon size={16}/> Students</Link>
                                    </>
                                ) : (
                                    <>
                                        <Link to="/student/home" className="hover:text-indigo-600 transition-colors flex items-center gap-2"><LayoutDashboard size={16}/> Home</Link>
                                        <Link to="/student/catalog" className="hover:text-indigo-600 transition-colors flex items-center gap-2"><BookOpen size={16}/> Catalog</Link>
                                    </>
                                )}
                            </nav>

                            <div className="h-6 w-px bg-slate-200 hidden md:block"></div>

                            {/* User Menu trigger */}
                            <div className="flex items-center gap-3">
                                <div className="flex flex-col items-end">
                                    <span className="text-sm font-semibold leading-none">{user.name}</span>
                                    <span className="text-xs text-indigo-600 font-medium capitalize mt-1 border border-indigo-100 bg-indigo-50/50 px-2 py-0.5 rounded-full">{user.role}</span>
                                </div>
                                <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-100 to-slate-100 border border-slate-200 shadow-sm flex items-center justify-center relative overflow-hidden group cursor-pointer" onClick={logout} title="Logout">
                                    <UserIcon className="h-5 w-5 text-indigo-600 group-hover:opacity-0 transition-opacity absolute" />
                                    <LogOut className="h-5 w-5 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity absolute" />
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </header>

            {/* Main Content Body */}
            <main className="flex-1 w-full pb-12">
                <div className="mx-auto max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
                    <Outlet />
                </div>
            </main>

            {/* Premium Footer */}
            <footer className="bg-white border-t border-slate-200/60 py-8 mt-auto">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                         <BookOpen className="h-5 w-5 text-indigo-300" />
                         <span className="text-slate-500 text-sm">© {new Date().getFullYear()} Library Management System Pro. All rights reserved.</span>
                    </div>
                    <div className="flex gap-4 text-sm text-slate-400">
                        <span className="hover:text-slate-600 cursor-pointer transition-colors">Privacy Policy</span>
                        <span className="hover:text-slate-600 cursor-pointer transition-colors">Terms of Service</span>
                        <span className="hover:text-slate-600 cursor-pointer transition-colors flex items-center gap-1"><Settings size={14}/> Support</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Layout;
