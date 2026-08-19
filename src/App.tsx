import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { Layout } from '@/layouts/Layout';
import { HomePage } from '@/pages/HomePage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { OrderTrackingPage } from '@/pages/OrderTrackingPage';
import { AuthPage } from '@/pages/AuthPage';
import { MyAccountPage } from '@/pages/MyAccountPage';
import { MyOrdersPage } from '@/pages/MyOrdersPage';
import { RequireAdmin } from '@/components/admin/RequireAdmin';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminOrdersPage } from '@/pages/admin/AdminOrdersPage';
import { AdminFinancePage } from '@/pages/admin/AdminFinancePage';
import { AdminCouriersPage } from '@/pages/admin/AdminCouriersPage';
import { AdminStockPage } from '@/pages/admin/AdminStockPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/cadastro" element={<AuthPage mode="signup" />} />
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminLayout>
                <AdminDashboardPage />
              </AdminLayout>
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/pedidos"
          element={
            <RequireAdmin>
              <AdminLayout>
                <AdminOrdersPage />
              </AdminLayout>
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/financeiro"
          element={
            <RequireAdmin>
              <AdminLayout>
                <AdminFinancePage />
              </AdminLayout>
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/motoboys"
          element={
            <RequireAdmin>
              <AdminLayout>
                <AdminCouriersPage />
              </AdminLayout>
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/estoque"
          element={
            <RequireAdmin>
              <AdminLayout>
                <AdminStockPage />
              </AdminLayout>
            </RequireAdmin>
          }
        />
        <Route
          path="*"
          element={
            <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/cardapio" element={<HomePage />} />
                <Route path="/carrinho" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/pedido/:id" element={<OrderTrackingPage />} />
                <Route path="/minha-conta" element={<MyAccountPage />} />
                <Route path="/meus-pedidos" element={<MyOrdersPage />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppRoutes />
      </CartProvider>
    </AuthProvider>
  );
}
