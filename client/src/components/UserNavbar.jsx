import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, Home, ClipboardList } from "lucide-react";

const UserNavbar = ({ onSearch }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear the stored user object from both storage locations (consistent with Login.jsx)
    localStorage.removeItem("user");
    sessionStorage.removeItem("user");
    // Also remove legacy keys if present
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-500 backdrop-blur-md text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0">
        {/* Left Section - Logo/Home */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/u/home")}>
          <Home size={24} className="hover:text-yellow-300 transition-transform transform hover:scale-110" />
          <h1 className="text-2xl font-semibold tracking-wide">FoodHub</h1>
        </div>

        {/* Center Section - Search Bar */}
        <div className="w-full sm:w-1/2 relative">
          <input
            type="text"
            placeholder="Search for restaurants or cuisines..."
            onChange={(e) => onSearch(e.target.value)}
            className="w-full px-4 py-2 rounded-full text-gray-800 focus:outline-none focus:ring-4 focus:ring-yellow-300 transition duration-200 shadow-inner"
          />
        </div>

        {/* Right Section - Links */}
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link
            to="/u/orders"
            className="flex items-center gap-1 px-3 py-2 rounded-full hover:bg-blue-700 transition-all duration-200"
          >
            <ClipboardList size={18} />
            <span>Orders</span>
          </Link>

          {/* Cart removed by request */}

          <button
            onClick={handleLogout}
            className="flex items-center gap-1 bg-red-500 hover:bg-red-600 px-3 py-2 rounded-full transition-all duration-200 shadow-md"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default UserNavbar;
