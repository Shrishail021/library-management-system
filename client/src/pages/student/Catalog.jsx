import { BookOpen, CheckCircle, Filter, Search, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axiosInstance';

const Catalog = () => {
    const [books, setBooks] = useState([]);
    const [query, setQuery] = useState('');
    const [genre, setGenre] = useState('');
    const [genres, setGenres] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchBooks = async (searchQuery = '', filterGenre = '') => {
        setLoading(true);
        try {
            const res = await api.get(`/books?query=${searchQuery}&genre=${filterGenre}`);
            setBooks(res.data);
            if (!filterGenre && genres.length === 0) {
                const uniqueGenres = [...new Set(res.data.map(b => b.genre).filter(Boolean))];
                setGenres(uniqueGenres);
            }
        } catch (err) {
            toast.error('Failed to search books');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchBooks(query, genre);
    };

    const handleBorrow = async (id) => {
        try {
            await api.post('/borrow', { book_id: id });
            toast.success('Book borrowed successfully! Add it to your shelf. 🎉');
            fetchBooks(query, genre); // Refresh inventory count
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to borrow book');
        }
    };

    return (
        <div className="space-y-8">
            <div className="border-b border-slate-200 pb-5">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">Library Catalog</h2>
                <p className="mt-2 text-sm text-slate-500">Discover millions of books, magazines, and more. Use the search to find exactly what you need.</p>
            </div>

            {/* Search and Filter Bar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                            <Search className="h-5 w-5 text-slate-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by title or author..."
                            className="block w-full rounded-xl border-0 py-3 pl-11 pr-4 text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 transition-all"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                    <div className="relative sm:w-64">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 z-10">
                            <Filter className="h-5 w-5 text-slate-400" />
                        </div>
                        <select
                            className="block w-full appearance-none rounded-xl border-0 py-3 pl-11 pr-10 text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 bg-white cursor-pointer transition-all"
                            value={genre}
                            onChange={(e) => {
                                setGenre(e.target.value);
                                fetchBooks(query, e.target.value); // Auto-submit on filter change
                            }}
                        >
                            <option value="">All Genres</option>
                            {genres.map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
                            <svg className="h-5 w-5 text-slate-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </div>
                    <button type="submit" className="shrink-0 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all">
                        Search
                    </button>
                </form>
            </div>

            {/* Results Grid */}
            {loading ? (
                <div className="flex h-64 items-center justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
                </div>
            ) : books.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                    <Search className="mx-auto h-12 w-12 text-slate-300" />
                    <h3 className="mt-4 text-sm font-semibold text-slate-900">No books found</h3>
                    <p className="mt-1 text-sm text-slate-500">We couldn't find anything matching your search criteria.</p>
                    <button onClick={() => { setQuery(''); setGenre(''); fetchBooks('', ''); }} className="mt-6 font-medium text-indigo-600 hover:text-indigo-500">
                        Clear all filters
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
                    {books.map(book => {
                        const isAvailable = book.available_copies > 0;
                        return (
                            <div key={book.id} className="group relative flex flex-col bg-white rounded-2xl shadow-sm ring-1 ring-slate-200 overflow-hidden hover:shadow-xl transition-all duration-300">
                                <div className="aspect-h-4 aspect-w-3 bg-slate-100 sm:aspect-none h-64 w-full relative overflow-hidden">
                                    {book.cover_url ? (
                                        <img src={book.cover_url} alt={book.title} className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500" />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-slate-400 bg-slate-50">
                                            <BookOpen className="h-10 w-10 opacity-20" />
                                        </div>
                                    )}

                                    {/* Genre Tag Overlay */}
                                    <div className="absolute top-3 left-3 flex gap-2">
                                        {book.genre && (
                                            <span className="inline-flex items-center rounded-md bg-white/90 backdrop-blur px-2 py-1 text-xs font-semibold text-slate-900 ring-1 ring-inset ring-slate-900/10 shadow-sm">
                                                {book.genre}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-1 flex-col p-5">
                                    <div className="mb-4">
                                        <h3 className="text-lg font-bold text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors" title={book.title}>{book.title}</h3>
                                        <p className="mt-1 text-sm text-slate-500 font-medium">{book.author}</p>
                                    </div>

                                    <p className="text-sm text-slate-600 line-clamp-3 mb-6 flex-1">
                                        {book.description || "No description available for this title."}
                                    </p>

                                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                                        <div className="flex items-center gap-1.5 text-sm">
                                            {isAvailable ? <CheckCircle className="h-4 w-4 text-green-500" /> : <XCircle className="h-4 w-4 text-red-500" />}
                                            <span className={isAvailable ? "text-green-700 font-medium" : "text-red-600 font-medium"}>
                                                {isAvailable ? `${book.available_copies} Left` : 'Out'}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => handleBorrow(book.id)}
                                            disabled={!isAvailable}
                                            className={`rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition-all ${isAvailable
                                                ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                                }`}
                                        >
                                            {isAvailable ? 'Borrow' : 'Waitlist'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Catalog;
