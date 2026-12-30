import { lazy, Suspense } from "react";
import { Link, Navigate, Routes, Route, useLocation } from "react-router-dom";

import { IS_LAUNCH_MODE } from "./config/launchConfig";
import MainLayout from "./app/layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import { AnimatedPage } from "./components/MotionPrimitives";
import Loader from "./components/Loader";
import Home from "./features/home/pages/Home";
import ComingSoon from "./features/launch/pages/ComingSoon";

const AdminLayout = lazy(() => import("./features/admin/layouts/AdminLayout"));
const AdminCars = lazy(() => import("./features/admin/pages/AdminCars"));
const AdminCarForm = lazy(() => import("./features/admin/pages/AdminCarForm"));
const AdminBookings = lazy(() => import("./features/admin/pages/AdminBookings"));
const AdminBookingDetails = lazy(() => import("./features/admin/pages/AdminBookingDetails"));
const AdminLocalPackages = lazy(() => import("./features/admin/pages/AdminLocalPackages"));
const AdminTourPackages = lazy(() => import("./features/admin/pages/AdminTourPackages"));
const AdminIssues = lazy(() => import("./features/admin/pages/AdminIssues"));
const AdminReviews = lazy(() => import("./features/admin/pages/AdminReviews"));
const AdminSettings = lazy(() => import("./features/admin/pages/AdminSettings"));
const AdminProfile = lazy(() => import("./features/admin/pages/AdminProfile"));

const Cars = lazy(() => import("./features/cars/pages/Cars"));
const Packages = lazy(() => import("./features/packages/pages/Packages"));
const PackageDetails = lazy(() => import("./features/packages/pages/PackageDetails"));
const Destinations = lazy(() => import("./features/destinations/pages/Destinations"));
const DestinationDetails = lazy(() => import("./features/destinations/pages/DestinationDetails"));
const Booking = lazy(() => import("./features/booking/pages/Booking"));
const LocalPackageBooking = lazy(() => import("./features/booking/pages/LocalPackageBooking"));
const TourPackageBooking = lazy(() => import("./features/booking/pages/TourPackageBooking"));
const Login = lazy(() => import("./features/auth/pages/Login"));
const Register = lazy(() => import("./features/auth/pages/Register"));
const ForgotPassword = lazy(() => import("./features/auth/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./features/auth/pages/ResetPassword"));
const Profile = lazy(() => import("./features/dashboard/pages/Profile"));
const MyBookings = lazy(() => import("./features/dashboard/pages/MyBookings"));
const BookingDetails = lazy(() => import("./features/dashboard/pages/BookingDetails"));
const About = lazy(() => import("./features/info/pages/About"));
const Faqs = lazy(() => import("./features/info/pages/Faqs"));
const Contact = lazy(() => import("./features/info/pages/Contact"));
const TermsAndConditions = lazy(() => import("./features/info/pages/TermsAndConditions"));
const ReportIssue = lazy(() => import("./features/issues/pages/ReportIssue"));
const MyReports = lazy(() => import("./features/issues/pages/MyReports"));

function RouteFallback() {
  return (
    <Loader
      size="medium"
      label="Loading page"
      fullScreen
      className="text-[var(--nex-focus-ring)]"
    />
  );
}

function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-transparent px-5 text-center text-[var(--nex-text)]">
      <p className="text-sm font-bold tracking-[0.2em] text-[var(--nex-focus-ring)]">
        404 ERROR
      </p>

      <h1 className="mt-4 text-5xl font-extrabold sm:text-7xl">
        Page not found.
      </h1>

      <p className="mt-5 max-w-md text-sm leading-7 text-[var(--nex-text-muted)]">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>

      <Link
        to="/"
        className="mt-8 rounded-lg bg-[var(--nex-btn-bg)] px-6 py-3 text-sm font-bold text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
      >
        BACK TO HOME
      </Link>
    </main>
  );
}

function App() {
  const { pathname } = useLocation();
  const routeKey = pathname.startsWith("/admin") ? "/admin" : pathname;

  return (
    <Suspense fallback={<RouteFallback />}>
      <AnimatedPage key={routeKey}>
        <Routes>
        {IS_LAUNCH_MODE && <Route path="/" element={<ComingSoon />} />}
        <Route element={<MainLayout />}>
          {!IS_LAUNCH_MODE && <Route path="/" element={<Home />} />}
          <Route path="/cars" element={<Cars />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/destinations/:slug" element={<DestinationDetails />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/packages/:id" element={<PackageDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/faqs" element={<Faqs />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
          <Route path="/terms" element={<TermsAndConditions />} />
          <Route path="/report-issue" element={<ReportIssue />} />
          <Route
            path="/my-reports"
            element={
              <ProtectedRoute>
                <MyReports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking"
            element={
              <ProtectedRoute>
                <Booking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking/local-package/:id"
            element={
              <ProtectedRoute>
                <LocalPackageBooking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/booking/tour-package/:id"
            element={
              <ProtectedRoute>
                <TourPackageBooking />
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
          <Route index element={<Navigate to="bookings" replace />} />
          <Route path="cars" element={<AdminCars />} />
          <Route path="cars/new" element={<AdminCarForm />} />
          <Route path="cars/:id/edit" element={<AdminCarForm />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="bookings/:id" element={<AdminBookingDetails />} />
          <Route path="local-packages" element={<AdminLocalPackages />} />
          <Route path="tour-packages" element={<AdminTourPackages />} />
          <Route path="issues" element={<AdminIssues />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="profile" element={<AdminProfile />} />
        </Route>
      </Routes>
      </AnimatedPage>
    </Suspense>
  );
}

export default App;
