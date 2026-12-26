
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../../features/home/components/Navbar";

export default function MainLayout() {
  const [dark, setDark] = useState(true);

  return (
    <div className="min-h-screen">
      <Navbar dark={dark} setDark={setDark} />
      <Outlet context={{ dark, setDark }} />
    </div>
  );
}
