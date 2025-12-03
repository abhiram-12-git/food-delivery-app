import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import FirmNavbar from "./FirmNavbar";

const FirmView = () => {
  const { id } = useParams();
  const [firm, setFirm] = useState(null);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");

  useEffect(() => {
    const fetchFirmAndProducts = async () => {
      try {
        console.log("Fetching data for firm ID:", id);
        const [firmRes, productRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/firms/${id}`),
          axios.get(`http://localhost:5000/api/products/firm/${id}`),
        ]);

        console.log("Firm Response:", firmRes.data);
        console.log("Products Response:", productRes.data);
        console.log("Firm Image Path:", firmRes.data.image);

        setFirm(firmRes.data);
        setProducts(productRes.data || []);
        setFilteredProducts(productRes.data || []);
        
        // Log the constructed image URL
        const imageUrl = firmRes.data.image
          ? firmRes.data.image.startsWith('http')
            ? firmRes.data.image
            : `http://localhost:5000${firmRes.data.image}`
          : "/images/no-image.png";
        console.log("Constructed Image URL:", imageUrl);
      } catch (error) {
        console.error("Error fetching firm or products:", error);
        console.error("Error details:", error.response?.data || error.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchFirmAndProducts();
  }, [id]);

  const handleFilter = (category) => {
    setCategory(category);
    if (category === "all") {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(products.filter((p) => (p.category || '').toLowerCase() === String(category || '').toLowerCase()));
    }
  };

if (loading) return <p className="text-center mt-10 text-lg">Loading...</p>;
  if (!firm)
    return <p className="text-center mt-10 text-lg text-red-500">Firm not found.</p>;

  const handleSearchFromNavbar = (term) => {
    const t = String(term || "").toLowerCase().trim();
    if (!t) {
      setFilteredProducts(products);
      return;
    }
    setFilteredProducts(products.filter((p) => (p.name || "").toLowerCase().includes(t)));
  };

  const categories = [
    "all",
    ...Array.from(new Set(products.map((p) => (p.category || "").toLowerCase()).filter(Boolean)))
  ];

  // (Removed storedUser read — not needed after removing vendor float button)

  // Removed handleMenuSelect (menu navigation handled inside FirmNavbar)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <FirmNavbar
        firmName={firm.firmName || firm.name}
        menuItems={products}
        onSearch={handleSearchFromNavbar}
      />

      {/* Vendor floating 'View Orders' button removed per request */}

      {/* Firm Banner */}
      <div className="relative h-56 sm:h-72 md:h-80 bg-gradient-to-br from-gray-100 to-white dark:from-gray-800 dark:to-gray-900 overflow-hidden">
        <img
          src={
            firm.image
              ? firm.image.startsWith('http')
                ? firm.image
                : `http://localhost:5000/uploads/${firm.image.replace('/uploads/', '')}`
              : "/images/no-image.png"
          }
          alt={firm.firmName || firm.name}
          className="object-cover w-full h-full brightness-90"
          onError={(e) => {
            console.error("Failed to load image:", firm.image);
            e.target.src = "/images/no-image.png";
          }}
        />
        <div className="absolute inset-0 bg-black/35 flex flex-col items-start justify-end p-6 sm:p-10 text-white">
          <h1 className="text-2xl sm:text-4xl font-bold drop-shadow">{firm.firmName || firm.name}</h1>
          <p className="mt-1 text-sm sm:text-base capitalize opacity-90">{firm.area || firm.address}</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Filter / Categories */}
        <div className="mt-6 flex flex-wrap gap-2 items-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleFilter(cat)}
              className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors ${
                category === cat
                  ? 'bg-emerald-600 text-white shadow-lg'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:bg-gray-100'
              }`}
            >
              {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-6 pb-12">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <article key={product._id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition">
                <div className="relative h-44 sm:h-48">
                  <img
                    src={
                      product.image
                        ? product.image.startsWith('http')
                          ? product.image
                          : `http://localhost:5000/uploads/${product.image.replace('/uploads/', '')}`
                        : '/images/no-image.png'
                    }
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.onerror = null; e.target.src = '/images/no-image.png'; }}
                  />
                  {product.bestseller && (
                    <span className="absolute top-3 left-3 bg-yellow-400 text-yellow-900 px-2 py-1 rounded text-xs font-semibold">Bestseller</span>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{product.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-300 mt-1 line-clamp-2">{product.description}</p>

                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-gray-400">Price</div>
                      <div className="text-lg font-bold text-emerald-600">₹{product.price}</div>
                    </div>

                    <Link
                      to={`/user/product/${product._id}`}
                      className="inline-flex items-center px-4 py-2 rounded-md bg-gradient-to-r from-indigo-600 to-pink-500 text-white text-sm font-medium hover:from-indigo-700 hover:to-pink-600"
                    >
                      View
                    </Link>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <p className="text-center col-span-full text-gray-500 text-lg mt-12">No products found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default FirmView;
