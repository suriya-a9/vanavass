import { useEffect } from "react";
import { scrollToId } from "./utils/animations";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminCategories from "./pages/admin/Categories";
import AdminRooms from "./pages/admin/Rooms";
import AdminBookings from "./pages/admin/Bookings";
import AdminLayout from "./admin/layouts/AdminLayout";
import AdminGuard from "./admin/layouts/AdminGuard";
import PrivateRoute from "./utils/privateRoute";
import { Toaster } from "react-hot-toast";
import AboutUs from "./pages/commonPages/AboutUs";
import Home from "./pages/commonPages/Home";
import Booking from "./pages/commonPages/Booking";
import Gallery from "./pages/commonPages/Gallery";
import MainLayout from "./layout/MainLayout";
import ClientDashboard from "./pages/client/Dashboard";
import CustomerAccount from "./pages/customer/CustomerAccount";

function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const frame = requestAnimationFrame(() => scrollToId(hash.slice(1)));
      return () => cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  return (
    <>
      <Routes>
        <Route path="/about" element={<AboutUs />} />
        <Route path="/" element={<Home />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/account" element={<CustomerAccount />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route element={<AdminGuard><AdminLayout /></AdminGuard>}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/categories" element={<AdminCategories />} />
          <Route path="/admin/rooms" element={<AdminRooms />} />
          <Route path="/admin/bookings" element={<AdminBookings />} />
          <Route path="/admin/inventory" element={<Navigate to="/admin/categories" replace />} />
        </Route>

        <Route
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          <Route path="/dashboard" element={<ClientDashboard />} />
        </Route>
      </Routes>
      <Toaster position="top-right" reverseOrder={false} duration={2000} />
    </>
  );
}

export default App;