
import { Link, Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import Home from "./features/home/pages/Home";
import Cars from "./features/cars/pages/Cars";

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

        {/* Cars Listing Page */}
        <Route path="/cars" element={<Cars />} />

        {/* Future pages */}
        {/* <Route path="/packages" element={<Packages />} /> */}
        {/* <Route path="/login" element={<Login />} /> */}
        {/* <Route path="/contact" element={<Contact />} /> */}

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
