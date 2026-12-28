import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import EmployeeSignup from './pages/EmployeeSignup';
import OwnerSignup from './pages/OwnerSignup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ProtectedRoute from './components/ProtectedRoute';
import * as D from './pages/Dashboards';
import Services from './Services';
import OwnerServices from './OwnerServices';
import Addresses from './pages/Addresses';
import Offers from './pages/Offers';
import OwnerCoupons from './pages/OwnerCoupons';
import ChangePassword from './pages/ChangePassword';
import PaintingConfigurator from './pages/PaintingConfigurator';
import BookPainting from './pages/BookPainting';
import KitchenCleaning from './pages/KitchenCleaning';
import BathroomCleaning from './pages/BathroomCleaning';
import HomeCleaning from './pages/HomeCleaning';
import BookingPlaceholder from './pages/BookingPlaceholder';

function RolesRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/login${search}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/roles" element={<RolesRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/login/:role" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/employee-signup" element={<EmployeeSignup />} />
      <Route path="/owner-signup" element={<OwnerSignup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/home-cleaning" element={<HomeCleaning />} />
      <Route path="/bathroom" element={<BathroomCleaning />} />
      <Route path="/kitchen" element={<KitchenCleaning />} />
      <Route path="/booking" element={<BookingPlaceholder />} />
      <Route path="/painting" element={<PaintingConfigurator />} />

      <Route path="/customer" element={<ProtectedRoute role="customer"><D.CustomerLayout /></ProtectedRoute>}>
        <Route index element={<D.CustomerHome />} />
        <Route path="services" element={<Services type="all" />} />
        <Route path="cleaning" element={<Services type="cleaning" />} />
        <Route path="maintenance" element={<Services type="maintenance" />} />
        <Route path="bookings" element={<D.CustomerBookings />} />
        <Route path="addresses" element={<Addresses />} />
        <Route path="offers" element={<Offers />} />
        <Route path="profile" element={<D.Profile />} />
        <Route path="password" element={<ChangePassword />} />
        <Route path="painting" element={<PaintingConfigurator />} />
        <Route path="painting-configurator" element={<PaintingConfigurator />} />
        <Route path="book/painting" element={<BookPainting />} />
        <Route path="kitchen" element={<KitchenCleaning hideNavbar />} />
        <Route path="bathroom" element={<BathroomCleaning hideNavbar />} />
        <Route path="home-cleaning" element={<HomeCleaning hideNavbar />} />
      </Route>

      <Route path="/owner" element={<ProtectedRoute role="owner"><D.OwnerLayout /></ProtectedRoute>}>
        <Route index element={<D.OwnerHome />} />
        <Route path="services" element={<OwnerServices />} />
        <Route path="employees" element={<D.OwnerEmployees />} />
        <Route path="customers" element={<D.OwnerCustomers />} />
        <Route path="bookings" element={<D.OwnerBookings />} />
        <Route path="coupons" element={<OwnerCoupons />} />
        <Route path="profile" element={<D.Profile />} />
        <Route path="password" element={<ChangePassword />} />
      </Route>

      <Route path="/employee" element={<ProtectedRoute role="employee"><D.EmployeeLayout /></ProtectedRoute>}>
        <Route index element={<D.EmployeeHome />} />
        <Route path="jobs" element={<D.EmployeeJobs />} />
        <Route path="profile" element={<D.Profile />} />
        <Route path="password" element={<ChangePassword />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}