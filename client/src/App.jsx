import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './routes/ProtectedRoute';
import Layout from './components/Layout';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import NotFound from './pages/NotFound';

import AdminDashboard from './pages/admin/AdminDashboard';
import BorrowRecords from './pages/admin/BorrowRecords';
import ManageBooks from './pages/admin/ManageBooks';
import Students from './pages/admin/Students';

import Catalog from './pages/student/Catalog';
import History from './pages/student/History';
import MyBooks from './pages/student/MyBooks';
import StudentHome from './pages/student/StudentHome';

const App = () => {
    return (
        <Routes>
            {/* Public Routes - No Layout applied directly here, handled in page if needed */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Base Redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Protected Routes wrapped in the Global Layout */}
            <Route element={<Layout />}>
                
                {/* Admin Routes */}
                <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/books" element={<ManageBooks />} />
                    <Route path="/admin/students" element={<Students />} />
                    <Route path="/admin/borrows" element={<BorrowRecords />} />
                </Route>

                {/* Student Routes */}
                <Route element={<ProtectedRoute allowedRoles={['student']} />}>
                    <Route path="/student/home" element={<StudentHome />} />
                    <Route path="/student/catalog" element={<Catalog />} />
                    <Route path="/student/my-books" element={<MyBooks />} />
                    <Route path="/student/history" element={<History />} />
                </Route>

            </Route>

            {/* Catch All */}
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
};

export default App;
