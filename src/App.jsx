import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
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
import { AdminDashboard, AdminOrders, AdminProducts, AdminTables, AdminExpenses } from './pages/AdminPortalPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF8F5] text-[#1C1917]">
      {!isAdmin && <Navbar />}
      <main className="flex-1">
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
                <Route path="/admin" element={<ProtectedRoute roles={['Admin']}><AdminLayout /></ProtectedRoute>}>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="tables" element={<AdminTables />} />
                  <Route path="expenses" element={<AdminExpenses />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
      </main>
      {!isAdmin && <Footer />}
    </div>
  );
}
