
import { Link, Routes, Route } from "react-router-dom";

import MainLayout from "./app/layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import AdminLayout from "./features/admin/layouts/AdminLayout";
import AdminDashboard from "./features/admin/pages/AdminDashboard";
import AdminCars from "./features/admin/pages/AdminCars";
import AdminCarForm from "./features/admin/pages/AdminCarForm";
import AdminBookings from "./features/admin/pages/AdminBookings";
import AdminBookingDetails from "./features/admin/pages/AdminBookingDetails";
import AdminLocalPackages from "./features/admin/pages/AdminLocalPackages";
import AdminTourPackages from "./features/admin/pages/AdminTourPackages";
import Home from "./features/home/pages/Home";
import Cars from "./features/cars/pages/Cars";
import Booking from "./features/booking/pages/Booking";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import ForgotPassword from "./features/auth/pages/ForgotPassword";
import ResetPassword from "./features/auth/pages/ResetPassword";
import Profile from "./features/dashboard/pages/Profile";
import MyBookings from "./features/dashboard/pages/MyBookings";
import BookingDetails from "./features/dashboard/pages/BookingDetails";

function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#06132F] px-5 text-center text-[#F8F0E5]">
      <p className="text-sm font-bold tracking-[0.2em] text-[#80AFFF]">
        404 ERROR
      </p>

      <h1 className="mt-4 text-5xl font-extrabold sm:text-7xl">
        Page not found.
      </h1>

      <p className="mt-5 max-w-md text-sm leading-7 text-white/60">
        The page you're looking for doesn't exist or may have been moved.
      </p>

      <Link
        to="/"
        className="mt-8 rounded-lg bg-[#F8F0E5] px-6 py-3 text-sm font-bold text-[#082052] transition-colors hover:bg-[#80AFFF]"
      >
        BACK TO HOME
      </Link>
    </main>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/cars" element={<Cars />} />
        <Route
          path="/booking"
          element={
            <ProtectedRoute>
              <Booking />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bookings/:id"
          element={
            <ProtectedRoute>
              <BookingDetails />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="cars" element={<AdminCars />} />
        <Route path="cars/new" element={<AdminCarForm />} />
        <Route path="cars/:id/edit" element={<AdminCarForm />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="bookings/:id" element={<AdminBookingDetails />} />
        <Route path="local-packages" element={<AdminLocalPackages />} />
        <Route path="tour-packages" element={<AdminTourPackages />} />
      </Route>
    </Routes>
  );
}

export default App;
