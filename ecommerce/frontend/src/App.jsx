import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Layout from './components/layout/Layout';
import AdminLayout from './components/layout/AdminLayout';
import PrivateRoute from './components/ui/PrivateRoute';
import AdminRoute from './components/ui/AdminRoute';

// Pages
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ShippingPage from './pages/ShippingPage';
import PaymentPage from './pages/PaymentPage';
import PlaceOrderPage from './pages/PlaceOrderPage';
import OrderPage from './pages/OrderPage';
import ProfilePage from './pages/ProfilePage';
import MyOrdersPage from './pages/MyOrdersPage';
import SearchPage from './pages/SearchPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProductsList from './pages/admin/AdminProductsList';
import AdminProductEdit from './pages/admin/AdminProductEdit';
import AdminOrdersList from './pages/admin/AdminOrdersList';
import AdminUsersList from './pages/admin/AdminUsersList';
import AdminUserEdit from './pages/admin/AdminUserEdit';

function App() {
  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="product/:id" element={<ProductPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="search" element={<SearchPage />} />

          {/* Protected */}
          <Route element={<PrivateRoute />}>
            <Route path="shipping" element={<ShippingPage />} />
            <Route path="payment" element={<PaymentPage />} />
            <Route path="placeorder" element={<PlaceOrderPage />} />
            <Route path="order/:id" element={<OrderPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="my-orders" element={<MyOrdersPage />} />
          </Route>

          {/* Admin */}
          <Route element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="admin/dashboard" element={<AdminDashboard />} />
              <Route path="admin/products" element={<AdminProductsList />} />
              <Route path="admin/product/:id/edit" element={<AdminProductEdit />} />
              <Route path="admin/orders" element={<AdminOrdersList />} />
              <Route path="admin/order/:id" element={<OrderPage />} />
              <Route path="admin/users" element={<AdminUsersList />} />
              <Route path="admin/user/:id/edit" element={<AdminUserEdit />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </>
  );
}

export default App;
