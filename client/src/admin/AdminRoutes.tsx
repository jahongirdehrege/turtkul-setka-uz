import { Navigate, Route, Routes } from 'react-router-dom';
import { App as AntdApp, ConfigProvider, theme as antdTheme } from 'antd';
import { useTheme } from '../contexts/ThemeContext';
import { AdminLayout, ProtectedRoute } from '../components/admin/AdminLayout';
import AdminLogin from '../pages/admin/AdminLogin';
import Dashboard from '../pages/admin/Dashboard';
import AdminProducts from '../pages/admin/Products';
import ProductForm from '../pages/admin/ProductForm';
import AdminCategories from '../pages/admin/Categories';
import AdminSettings from '../pages/admin/Settings';

export default function AdminRoutes() {
  const { theme } = useTheme();
  const dark = theme === 'dark';

  return (
    <ConfigProvider
      theme={{
        algorithm: dark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#e08a4b',
          colorInfo: '#e08a4b',
          colorLink: '#e08a4b',
          borderRadius: 12,
          fontFamily: "'Manrope', ui-sans-serif, system-ui, sans-serif",
          colorBgBase: dark ? '#0a0d11' : '#f1eee8',
          colorTextBase: dark ? '#f2f5f7' : '#12171c',
        },
        components: {
          Table: {
            headerBg: 'transparent',
            rowHoverBg: dark ? 'rgba(255,255,255,0.04)' : 'rgba(20,25,30,0.03)',
          },
          Modal: {
            contentBg: dark ? '#0d1116' : '#ffffff',
            headerBg: dark ? '#0d1116' : '#ffffff',
          },
          Tabs: {
            itemSelectedColor: '#e08a4b',
            inkBarColor: '#e08a4b',
          },
        },
      }}
    >
      <AntdApp>
        <Routes>
          <Route path="login" element={<AdminLogin />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="products/new" element={<ProductForm />} />
              <Route path="products/:id" element={<ProductForm />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </AntdApp>
    </ConfigProvider>
  );
}
