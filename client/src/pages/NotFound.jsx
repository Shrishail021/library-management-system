import { Link } from 'react-router-dom';

const NotFound = () => {
    return (
        <div className="min-h-full flex flex-col justify-center items-center py-20">
            <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
            <p className="text-xl text-gray-600 mb-8">Page Not Found</p>
            <Link to="/" className="text-indigo-600 hover:text-indigo-500 font-semibold border border-indigo-600 px-6 py-2 rounded-md hover:bg-indigo-50">
                Go Home
            </Link>
        </div>
    );
};

export default NotFound;
