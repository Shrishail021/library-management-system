import { useEffect, useState, useRef } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axiosInstance';

const ManageBooks = () => {
    const [books, setBooks] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Core form data
    const [formData, setFormData] = useState({ 
        id: null, title: '', author: '', genre: '', description: '', total_copies: 1 
    });
    
    // For local file 
    const [coverFile, setCoverFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const fileInputRef = useRef(null);

    const fetchBooks = async () => {
        try {
            const res = await api.get('/books');
            setBooks(res.data);
        } catch (err) {
            toast.error('Failed to load books');
        }
    };

    useEffect(() => {
        fetchBooks();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this book?')) return;
        try {
            await api.delete(`/books/${id}`);
            toast.success('Book deleted');
            fetchBooks();
        } catch (err) {
            toast.error('Failed to delete book');
        }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setCoverFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const openEditModal = (book) => {
        setFormData({
            id: book.id,
            title: book.title,
            author: book.author,
            genre: book.genre || '',
            description: book.description || '',
            total_copies: book.total_copies
        });
        setCoverFile(null);
        setPreviewUrl(book.cover_url || null);
        setIsModalOpen(true);
    };

    const openAddModal = () => {
        setFormData({ id: null, title: '', author: '', genre: '', description: '', total_copies: 1 });
        setCoverFile(null);
        setPreviewUrl(null);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        if (previewUrl && coverFile) {
            URL.revokeObjectURL(previewUrl);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Build FormData for multipart/form-data request
        const submissionData = new FormData();
        submissionData.append('title', formData.title);
        submissionData.append('author', formData.author);
        submissionData.append('genre', formData.genre);
        submissionData.append('description', formData.description);
        submissionData.append('total_copies', formData.total_copies);
        
        if (coverFile) {
            submissionData.append('cover_image', coverFile);
        }

        try {
            if (formData.id) {
                await api.put(`/books/${formData.id}`, submissionData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Book updated seamlessly ✨');
            } else {
                await api.post('/books', submissionData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('New book published! 📚');
            }
            closeModal();
            fetchBooks();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save book');
        }
    };

    return (
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <div className="sm:flex sm:items-center sm:justify-between mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="sm:flex-auto">
                    <h1 className="text-2xl font-bold leading-6 text-gray-900 tracking-tight">Library Inventory</h1>
                    <p className="mt-2 text-sm text-gray-500">Manage all books, covers, and availability in your system.</p>
                </div>
                <div className="mt-4 sm:mt-0 sm:flex-none">
                    <button 
                        onClick={openAddModal} 
                        className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 hover:shadow-md transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                        <svg className="-ml-0.5 mr-2 h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                        </svg>
                        Add New Book
                    </button>
                </div>
            </div>

            {/* Inventory Table Array */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50/50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Book Name</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Author</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Genre</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Manage</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {books.map((book) => (
                                <tr key={book.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-12 w-10 flex-shrink-0 bg-gray-100 rounded object-cover overflow-hidden ring-1 ring-gray-900/5">
                                                {book.cover_url ? (
                                                    <img src={book.cover_url} className="h-full w-full object-cover" alt="" />
                                                ) : (
                                                    <div className="h-full w-full bg-gray-200 flex items-center justify-center text-[8px] text-gray-400">No Cover</div>
                                                )}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-semibold text-gray-900">{book.title}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{book.author}</td>
                                    <td className="px-6 py-4 whitespace-nowrap"><span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10">{book.genre || 'None'}</span></td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`font-medium ${book.available_copies === 0 ? 'text-red-600' : 'text-green-600'}`}>
                                            {book.available_copies}
                                        </span>
                                        <span className="text-gray-400 mx-1">/</span>
                                        <span className="text-gray-500">{book.total_copies}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => openEditModal(book)} className="text-indigo-600 hover:text-indigo-900 mr-5 transition-colors">Edit</button>
                                        <button onClick={() => handleDelete(book.id)} className="text-red-500 hover:text-red-700 transition-colors">Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Premium Glass Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
                    <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity" onClick={closeModal}></div>
                    
                    <div className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-xl border border-gray-100 pb-2">
                        <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                            <h2 className="text-2xl font-bold leading-6 text-gray-900 mb-6 tracking-tight">
                                {formData.id ? 'Edit Masterpiece' : 'Publish New Book'}
                            </h2>
                            
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium leading-6 text-gray-900">Book Title</label>
                                        <div className="mt-1">
                                            <input type="text" required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} 
                                                   className="block w-full rounded-xl border-0 py-2.5 px-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 transition-all" 
                                                   placeholder="The Great Gatsby" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium leading-6 text-gray-900">Author</label>
                                        <div className="mt-1">
                                            <input type="text" required value={formData.author} onChange={e => setFormData({ ...formData, author: e.target.value })} 
                                                   className="block w-full rounded-xl border-0 py-2.5 px-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm transition-all" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium leading-6 text-gray-900">Genre</label>
                                        <div className="mt-1">
                                            <input type="text" value={formData.genre} onChange={e => setFormData({ ...formData, genre: e.target.value })} 
                                                   className="block w-full rounded-xl border-0 py-2.5 px-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm transition-all" />
                                        </div>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium leading-6 text-gray-900">Cover Artwork (Local File)</label>
                                        <div className="mt-2 flex items-center gap-x-4">
                                            <div className="h-24 w-16 overflow-hidden rounded-lg bg-gray-100 ring-1 ring-gray-300 shadow-sm flex items-center justify-center">
                                                {previewUrl ? (
                                                    <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                                                ) : (
                                                    <svg className="h-8 w-8 text-gray-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 012.25-2.25h16.5A2.25 2.25 0 0122.5 6v12a2.25 2.25 0 01-2.25 2.25H3.75A2.25 2.25 0 011.5 18V6zM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0021 18v-1.94l-2.69-2.689a1.5 1.5 0 00-2.12 0l-.88.879.97.97a.75.75 0 11-1.06 1.06l-5.16-5.159a1.5 1.5 0 00-2.12 0L3 16.061zm10.125-7.81a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z" clipRule="evenodd" /></svg>
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept="image/*" />
                                                <button type="button" onClick={() => fileInputRef.current.click()} className="rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 transition-all">
                                                    Choose Image
                                                </button>
                                                <p className="mt-2 text-xs leading-5 text-gray-500">JPG, PNG, WEBP up to 5MB</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium leading-6 text-gray-900">Total Copies in Inventory</label>
                                        <div className="mt-1">
                                            <input type="number" required min="1" value={formData.total_copies} onChange={e => setFormData({ ...formData, total_copies: e.target.value })} 
                                                   className="block w-full rounded-xl border-0 py-2.5 px-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm transition-all" />
                                        </div>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="block text-sm font-medium leading-6 text-gray-900">Description / Synopsis</label>
                                        <div className="mt-1">
                                            <textarea rows="3" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} 
                                                      className="block w-full rounded-xl border-0 py-2.5 px-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm transition-all" 
                                                      placeholder="A brief summary of the book..."></textarea>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-6 sm:flex sm:flex-row-reverse sm:px-0 pt-4 border-t border-gray-100 gap-3">
                                    <button type="submit" className="inline-flex w-full justify-center rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 hover:shadow-md transition-all sm:w-auto">
                                        {formData.id ? 'Save Changes' : 'Publish to Library'}
                                    </button>
                                    <button type="button" onClick={closeModal} className="mt-3 inline-flex w-full justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto transition-all">
                                        Cancel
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

export default ManageBooks;
