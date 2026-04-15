import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ContentTypeProvider } from './context/ContentTypeContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Onboarding from './pages/Onboarding';
import MovieDetail from './pages/MovieDetail';
import ForgotPassword from './pages/ForgotPassword';
import AdminDashboard from './pages/AdminDashboard';
import Watchlist from './pages/Watchlist';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

const PrivateRoute = ({ children }) => {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  return user?.is_admin ? children : <Navigate to="/" replace />;
};

export default function App() {
  return (
    <ContentTypeProvider>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/onboarding" element={<PrivateRoute><Onboarding /></PrivateRoute>} />
          <Route path="/" element={<PrivateRoute><Navbar /><Home /><Footer /></PrivateRoute>} />
          <Route path="/movie/:id" element={<PrivateRoute><Navbar /><MovieDetail /><Footer /></PrivateRoute>} />
          <Route path="/admin" element={<AdminRoute><Navbar /><AdminDashboard /><Footer /></AdminRoute>} />
          <Route path="/watchlist" element={<PrivateRoute><Navbar /><Watchlist /><Footer /></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </ContentTypeProvider>
  );
}
