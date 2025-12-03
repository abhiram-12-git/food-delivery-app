import React, { useEffect, useState } from "react";
import { Menu, Sun, Moon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

// small helper: decode JWT payload and check expiry
const decodeJwt = (token) => {
  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    if (decoded.exp && Date.now() >= decoded.exp * 1000) return null;
    return decoded;
  } catch {
    return null;
  }
};

const Navbar = ({ toggleSidebar }) => {
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode } = useTheme();
  const [auth, setAuth] = useState({ isAuthenticated: false, role: null });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("user") || sessionStorage.getItem("user");
      if (!saved) return;
      const user = JSON.parse(saved);
      const token = user?.token;
      if (!token) return;
      const decoded = decodeJwt(token);
      if (!decoded) return;
      setAuth({ isAuthenticated: true, role: user.role || decoded.role || null });
    } catch {
      // ignore
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    sessionStorage.removeItem("user");
    setAuth({ isAuthenticated: false, role: null });
    navigate("/login");
  };

  return (
    <div
      className="w-full flex justify-between items-center px-6 py-4 
                 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 
                 text-white shadow-md backdrop-blur-md sticky top-0 z-50"
    >
      <div className="flex items-center gap-4">
        {/* Hamburger for mobile */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-gray-700 transition"
          onClick={toggleSidebar}
        >
          <Menu size={24} />
        </button>

        {/* Logo */}
        <div
          className="text-2xl font-extrabold tracking-wide cursor-pointer 
                     hover:text-blue-400 transition"
        >
          <Link to={auth.isAuthenticated ? (auth.role === "vendor" ? "/home" : "/u/home") : "/"}>
            Vendor<span className="text-blue-500">Dashboard</span>
          </Link>
        </div>
      </div>

      <div className="hidden md:flex items-center space-x-6">
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-lg hover:bg-gray-700 transition-all duration-200"
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? (
            <Sun size={20} className="text-yellow-400" />
          ) : (
            <Moon size={20} className="text-gray-300" />
          )}
        </button>
        {!auth.isAuthenticated ? (
          <>
            <Link to="/login">
              <span className="cursor-pointer px-3 py-1 rounded-md hover:bg-blue-600 transition">
                Login
              </span>
            </Link>
            <Link to="/register">
              <span className="cursor-pointer px-3 py-1 rounded-md hover:bg-green-600 transition">
                Register
              </span>
            </Link>
          </>
        ) : (
          <>
            <Link to={auth.role === "vendor" ? "/home" : "/u/home"}>
              <span className="cursor-pointer px-3 py-1 rounded-md hover:bg-gray-700 transition">
                Dashboard
              </span>
            </Link>
            <button
              onClick={handleLogout}
              className="px-3 py-1 rounded-md bg-red-600 hover:bg-red-700 transition"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Navbar;
