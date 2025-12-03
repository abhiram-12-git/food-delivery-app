import React, { useState, useMemo, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

// Menu shows categories and expandable product lists. Mobile-friendly (tap to open).
const FirmNavbar = ({ firmName, menuItems = [], onSearch }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  // Compute unique categories from menuItems
  const categories = useMemo(() => {
    const map = new Map();
    (menuItems || []).forEach((item) => {
      const cat = item.category || "uncategorized";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(item);
    });
    return Array.from(map.entries()).map(([name, items]) => ({ name, items }));
  }, [menuItems]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setActiveCategory(null);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (onSearch) onSearch(value);
  };

  const toggleOpen = () => setOpen((v) => !v);

  const handleCategoryClick = (catName) => {
    // always open the selected category (do not toggle)
    setActiveCategory(catName);
  };

  const handleProductClick = (productId) => {
    // close menu and navigate to product detail
    setOpen(false);
    setActiveCategory(null);
    navigate(`/user/product/${productId}`);
  };

  return (
    <nav className="bg-slate-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between" ref={containerRef}>
        <h1 className="text-2xl font-bold text-yellow-400">{firmName || "FoodieApp"}</h1>

        <div className="flex items-center gap-25">
          {/* Menu toggle */}
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleOpen();
              }}
              aria-expanded={open}
              aria-haspopup="true"
              className="px-3 py-2 rounded-md bg-slate-700 hover:bg-slate-600 transition"
            >
              Menu ▾
            </button>

            {open && (
              <div className="absolute right-0 mt-2 w-64 bg-white text-gray-800 rounded-md shadow-lg z-50 p-2">
                {categories.length === 0 ? (
                  <p className="px-3 py-2 text-gray-500 text-sm">No menu items</p>
                ) : (
                  <div className="space-y-2">
                    {categories.map((cat) => (
                      <div key={cat.name}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('Menu category clicked:', cat.name);
                            handleCategoryClick(cat.name);
                          }}
                          className="w-full text-left px-3 py-2 rounded hover:bg-gray-100 flex justify-between items-center"
                        >
                          <span className="capitalize">{cat.name}</span>
                          <span className="text-sm text-gray-500">{cat.items.length}</span>
                        </button>

                        {activeCategory === cat.name && (
                          <div className="mt-1 ml-2 border-l border-gray-200 pl-2">
                            {cat.items.map((it) => (
                              <button
                                key={it._id}
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  console.log('Menu product clicked:', it._id, it.name);
                                  handleProductClick(it._id);
                                }}
                                className="w-full text-left px-3 py-2 rounded hover:bg-gray-100 text-sm"
                              >
                                {it.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Search Input */}
          <div className="flex items-center bg-slate-700 rounded-lg px-3 py-1">
            <Search className="text-gray-300 w-5 h-5 mr-2" />
            <input
              type="text"
              placeholder="Search menu..."
              value={searchTerm}
              onChange={handleSearch}
              className="bg-transparent outline-none text-white placeholder-gray-400"
            />
          </div>

          {/* Navigation Links */}
          <ul className="hidden md:flex space-x-8">
            <li>
              <Link to="/" className="hover:text-yellow-400 transition">Home</Link>
            </li>
            <li>
              <Link to="/category" className="hover:text-yellow-400 transition">Category</Link>
            </li>
            {/* Orders link removed per request */}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default FirmNavbar;
