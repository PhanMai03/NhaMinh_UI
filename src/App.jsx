import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/layout/ProtectedRoute';
import HomePage from './pages/HomePage';
import DrinkDetailPage from './pages/DrinkDetailPage';
import TablesPage from './pages/TablesPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import AdminLayout from './components/admin/AdminLayout';
import ErrorBoundary from './components/ui/ErrorBoundary';
import { AdminDashboard, AdminOrders, AdminProducts, AdminTables, AdminExpenses } from './pages/AdminPortalPage';
import BannersTab from './components/admin/BannersTab';
import VouchersTab from './components/admin/VouchersTab';
import AdminMessagesPage from './pages/AdminMessagesPage';
import ChatWidget from './components/chat/ChatWidget';
import { RealtimeProvider } from './context/RealtimeContext';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RealtimeProvider>
          <CartProvider>
            <AppShell />
          </CartProvider>
        </RealtimeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

const EMPLOYEE_ROLES = ['Admin', 'Staff', 'Barista', 'Server'];

function AdminIndexRedirect() {
  const { isAdmin } = useAuth();
  return <Navigate to={isAdmin ? '/admin/dashboard' : '/admin/orders'} replace />;
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5] text-[#1C1917]">
      {!isAdmin && <Navbar />}
      <main className="flex-1">
              <ErrorBoundary>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/drinks/:id" element={<DrinkDetailPage />} />
                <Route path="/tables" element={<TablesPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                <Route
                  path="/cart"
                  element={
                    <ProtectedRoute>
                      <CartPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute>
                      <OrdersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/admin" element={<ProtectedRoute roles={EMPLOYEE_ROLES}><AdminLayout /></ProtectedRoute>}>
                  <Route index element={<AdminIndexRedirect />} />
                  <Route path="dashboard" element={<ProtectedRoute roles={['Admin']}><AdminDashboard /></ProtectedRoute>} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="products" element={<ProtectedRoute roles={['Admin']}><AdminProducts /></ProtectedRoute>} />
                  <Route path="tables" element={<AdminTables />} />
                  <Route path="expenses" element={<ProtectedRoute roles={['Admin']}><AdminExpenses /></ProtectedRoute>} />
                  <Route path="banners" element={<ProtectedRoute roles={['Admin']}><BannersTab /></ProtectedRoute>} />
                  <Route path="vouchers" element={<ProtectedRoute roles={['Admin']}><VouchersTab /></ProtectedRoute>} />
                  <Route path="messages" element={<AdminMessagesPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </ErrorBoundary>
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <ChatWidget />}
    </div>
  );
}
