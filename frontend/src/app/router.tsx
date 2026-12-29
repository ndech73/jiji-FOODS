import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicHomePage } from '../features/home/pages/PublicHomePage';
import { IntroPage } from '../features/home/pages/IntroPage.tsx';
import { hasSeenIntro, markIntroSeen } from '../features/home/introSession';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { RegisterPage } from '../features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '../features/auth/pages/ResetPasswordPage';
import { AdminLayout } from '../features/admin/layout/AdminLayout';
import { AdminOverviewPage, AdminSellersPage } from '../features/admin/pages/AdminPages';
import { CustomerLayout } from '../features/customer/layout/CustomerLayout';
import {
  CustomerAddressesPage,
  CustomerCartPage,
  CustomerPaymentsPage,
  CustomerProfilePage,
} from '../features/customer/pages/CustomerPages';
import { CustomerOverviewPage } from '../features/customer/pages/CustomerHome';
import { CustomerOrdersPage } from '../features/customer/pages/CustomerOrdersPage';
import { CustomerBrowsePage } from '../features/customer/pages/CustomerBrowsePage';
import { VendorLayout } from '../features/vendor/layout/VendorLayout';
import {
  VendorEarningsPage,
  VendorProfilePage,
} from '../features/vendor/pages/VendorPages';
import { VendorOverviewPage } from '../features/vendor/pages/VendorHome';
import { VendorProductsPage } from '../features/vendor/pages/VendorProductPage';
import { VendorOrdersPage } from '../features/vendor/pages/VendorOrdersPage';
import { RiderLayout } from '../features/rider/layout/RiderLayout';
import {
  RiderAvailabilityPage,
  RiderDeliveriesPage,
  RiderEarningsPage,
} from '../features/rider/pages/RiderPages';
import { RiderOverviewPage } from '../features/rider/pages/RiderHome';
import type { UserRole } from '../types/auth';
import { useAuth } from './providers/AuthProvider';
import { dashboardPath } from './routes';

function RoleHomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? dashboardPath(user.role) : '/login'} replace />;
}

// The front door. A registered person who opens the app sees the welcome page first.
// After that, the front door shows the normal home page until they close the app.
function HomeEntry() {
  const { user, isReady } = useAuth();

  if (!isReady) {
    return <p role="status">Getting things ready…</p>;
  }

  if (user && !hasSeenIntro()) {
    return <Navigate to="/intro" replace />;
  }

  return <PublicHomePage />;
}

export function AppRouter() {
  const { pathname } = useLocation();

  // Once the person goes anywhere past the front door, the welcome page has done its job
  useEffect(() => {
    if (pathname !== '/' && pathname !== '/intro') {
      markIntroSeen();
    }
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<HomeEntry />} />
      <Route path="/intro" element={<IntroPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route element={<ProtectedRoute role={'CUSTOMER' satisfies UserRole} />}>
        <Route path="/customer" element={<CustomerLayout />}>
          <Route index element={<CustomerOverviewPage />} />
          <Route path="browse" element={<CustomerBrowsePage />} />
          <Route path="cart" element={<CustomerCartPage />} />
          <Route path="orders" element={<CustomerOrdersPage />} />
          <Route path="profile" element={<CustomerProfilePage />} />
          <Route path="addresses" element={<CustomerAddressesPage />} />
          <Route path="payments" element={<CustomerPaymentsPage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute role={'VENDOR' satisfies UserRole} />}>
        <Route path="/vendor" element={<VendorLayout />}>
          <Route index element={<VendorOverviewPage />} />
          <Route path="profile" element={<VendorProfilePage />} />
          <Route path="products" element={<VendorProductsPage />} />
          <Route path="orders" element={<VendorOrdersPage />} />
          <Route path="earnings" element={<VendorEarningsPage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute role={'RIDER' satisfies UserRole} />}>
        <Route path="/rider" element={<RiderLayout />}>
          <Route index element={<RiderOverviewPage />} />
          <Route path="availability" element={<RiderAvailabilityPage />} />
          <Route path="deliveries" element={<RiderDeliveriesPage />} />
          <Route path="earnings" element={<RiderEarningsPage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute role={'ADMIN' satisfies UserRole} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="sellers" element={<AdminSellersPage />} />
        </Route>
      </Route>
      <Route path="*" element={<RoleHomeRedirect />} />
    </Routes>
  );
}