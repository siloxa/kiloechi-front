// The admin panel: a separate app with its own session (AuthProvider scope="admin") and its own login page.
// Loaded on demand from App.jsx so customers never download it.
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, RequireAuth } from '../../lib/auth.jsx';
import AdminLayout from './AdminLayout.jsx';
import Dashboard from './Dashboard.jsx';
import Products from './Products.jsx';
import ProductForm from './ProductForm.jsx';
import Orders from './Orders.jsx';
import Categories from './Categories.jsx';
import Customers from './Customers.jsx';
import Settings from './Settings.jsx';
import AdminLogin from './AdminLogin.jsx';
import AdminAccount from './AdminAccount.jsx';
import '../../admin.css';

export default function AdminApp() {
  return (
    <AuthProvider scope="admin">
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        <Route element={<RequireAuth><AdminLayout /></RequireAuth>}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id" element={<ProductForm />} />
          <Route path="orders" element={<Orders />} />
          <Route path="categories" element={<Categories />} />
          <Route path="customers" element={<Customers />} />
          <Route path="settings" element={<Settings />} />
          <Route path="account" element={<AdminAccount />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
