import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../../features/home/components/Navbar";

const THEME_STORAGE_KEY = "nextrides-theme";

const getInitialDark = () => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light") return false;
    if (saved === "dark") return true;
  } catch {
    // Ignore storage access errors
  }
  return true;
};

export default function MainLayout() {
  const [dark, setDark] = useState(getInitialDark);

  useEffect(() => {
    const theme = dark ? "dark" : "light";
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.setAttribute("data-theme", theme);
  }, [dark]);

  return (
    <div className="min-h-screen">
      <Navbar dark={dark} setDark={setDark} />
      <Outlet context={{ dark, setDark }} />
    </div>
  );
}
