import React, { useState, useEffect } from "react";
import { Building2, Package, Boxes, Users, ShoppingCart, Menu } from "lucide-react"; // ✅ Added Menu icon
import { Link } from "react-router-dom";
import axios from 'axios';

const Sidebar = () => {
  const [active, setActive] = useState("All Product");

  const menuItems = [
    { name: "Add Firm", icon: <Building2 size={20} />, Link: "/home/add-firm" },
    { name: "Add Product", icon: <Package size={20} />, Link: "/home/add-product" },
    { name: "All Product", icon: <Boxes size={20} />, Link: "/home/products" },
  ];

  const [firmOrderLink, setFirmOrderLink] = useState(null);
  const [loadingFirm, setLoadingFirm] = useState(false);

  const user = JSON.parse(localStorage.getItem('user'));

  // If vendor is logged in, fetch vendor details to get firm id to link to firm orders
  useEffect(() => {
    // Only for logged-in vendors
    if (!user || user.role !== 'vendor' || !user.id) return;

    // If login already provided firm info, use it (no fetch)
      if (user.firm && Array.isArray(user.firm) && user.firm.length > 0) {
      const firmId = user.firm[0]._id || user.firm[0];
      if (firmId) {
        setFirmOrderLink(`/home/firm/${firmId}/orders`);
        return;
      }
    }    const fetchVendor = async () => {
      setLoadingFirm(true);
      try {
        const res = await axios.get(`http://localhost:5000/api/vendors/get-vendorById/${user.id}`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        const vendor = res.data.vendor;
        const firmId = vendor?.firm?.[0]?._id;
        if (firmId) setFirmOrderLink(`/firm/${firmId}/orders`);
      } catch (err) {
        console.error('Failed to fetch vendor/firms for sidebar:', err.response?.data || err.message);
      } finally {
        setLoadingFirm(false);
      }
    };

    fetchVendor();
  }, [user]);

  return (
    <div className="h-screen w-64 bg-gray-900 text-gray-200 shadow-xl flex flex-col">
      {/* Logo / Title */}
      <div className="px-6 py-4 text-xl font-bold text-white border-b border-gray-700">
        Vendor Panel
      </div>

      {/* Menu */}
      <ul className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <li key={item.name}>
            <Link
              to={item.Link}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer transition ${
                active === item.name
                  ? "bg-blue-600 text-white shadow-md"
                  : "hover:bg-gray-700 hover:text-white"
              }`}
              onClick={() => setActive(item.name)}
            >
              {item.icon}
              <span className="text-sm font-medium">{item.name}</span>
            </Link>
          </li>
        ))}

        {/* Vendor-only: Firm Orders link (resolved after fetching vendor's firm) */}
        {user?.role === 'vendor' && (
          loadingFirm ? (
            <li className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300">Loading firm orders...</li>
          ) : firmOrderLink ? (
            <li>
              <Link
                to={firmOrderLink}
                className={`flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer transition ${
                  active === 'Firm Orders'
                    ? "bg-blue-600 text-white shadow-md"
                    : "hover:bg-gray-700 hover:text-white"
                }`}
                onClick={() => setActive('Firm Orders')}
              >
                <ShoppingCart size={20} />
                <span className="text-sm font-medium">Firm Orders</span>
              </Link>
            </li>
          ) : (
            // Fallback: vendor orders overview
            <li>
              <Link
                to="/home/orders"
                className={`flex items-center gap-3 px-4 py-2 rounded-lg cursor-pointer transition ${
                  active === 'Vendor Orders'
                    ? "bg-blue-600 text-white shadow-md"
                    : "hover:bg-gray-700 hover:text-white"
                }`}
                onClick={() => setActive('Vendor Orders')}
              >
                <ShoppingCart size={20} />
                <span className="text-sm font-medium">Vendor Orders</span>
              </Link>
            </li>
          )
        )}
      </ul>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-700 text-sm text-gray-400">
        © 2025 Vendor App
      </div>
    </div>
  );
};

export default Sidebar;
