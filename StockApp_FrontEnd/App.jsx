import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import LoginPage    from './pages/LoginPage';
import OtpPage      from './pages/OtpPage';
import RegisterPage from './pages/RegisterPage';
import PrivateRoute from './components/PrivateRoute';
import MainLayout   from './components/MainLayout';

import AdminDashboard   from './pages/admin/AdminDashboard';
import UserManagement   from './pages/admin/UserManagement';
import SetPermissions   from './pages/admin/SetPermissions';
import AuditLog         from './pages/admin/AuditLog';

import PurchaseDashboard from './pages/purchase/PurchaseDashboard';
import PurchaseOrders    from './pages/purchase/PurchaseOrders';
import SalesOrders       from './pages/purchase/SalesOrders';
import SalesHistory      from './pages/purchase/SalesHistory';

import WarehouseDashboard from './pages/warehouse/WarehouseDashboard';
import StockList          from './pages/warehouse/StockList';
import AdjustStock        from './pages/warehouse/AdjustStock';
import LowStockAlerts     from './pages/warehouse/LowStockAlerts';

import IncomingDashboard from './pages/incoming/IncomingDashboard';
import ShipmentsList     from './pages/incoming/ShipmentsList';
import ReceiveInspect    from './pages/incoming/ReceiveInspect';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/otp"      element={<OtpPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/"         element={<Navigate to="/login" />} />

          {/* Protected Routes inside MainLayout */}
          <Route element={<PrivateRoute><MainLayout /></PrivateRoute>}>

            {/* Admin */}
            <Route path="/admin"             element={<AdminDashboard />} />
            <Route path="/admin/users"       element={<UserManagement />} />
            <Route path="/admin/permissions" element={<SetPermissions />} />
            <Route path="/admin/audit"       element={<AuditLog />} />

            {/* Purchase & Sales */}
            <Route path="/purchase"         element={<PurchaseDashboard />} />
            <Route path="/purchase/orders"  element={<PurchaseOrders />} />
            <Route path="/sales/orders"     element={<SalesOrders />} />
            <Route path="/sales/history"    element={<SalesHistory />} />

            {/* Warehouse */}
            <Route path="/warehouse"        element={<WarehouseDashboard />} />
            <Route path="/warehouse/stock"  element={<StockList />} />
            <Route path="/warehouse/adjust" element={<AdjustStock />} />
            <Route path="/warehouse/alerts" element={<LowStockAlerts />} />

            {/* Incoming */}
            <Route path="/incoming"           element={<IncomingDashboard />} />
            <Route path="/incoming/shipments" element={<ShipmentsList />} />
            <Route path="/incoming/receive"   element={<ReceiveInspect />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;