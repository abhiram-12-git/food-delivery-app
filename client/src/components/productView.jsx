import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const ProductView = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [orderStatus, setOrderStatus] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:5000/api/products/${id}`);
        setProduct(res.data);
      } catch (err) {
        console.error('Error fetching product:', err.response?.data || err.message);
        setOrderStatus({ type: 'error', message: 'Failed to load product.' });
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const navigate = useNavigate();

  const increment = () => setQuantity((q) => Math.min(99, q + 1));
  const decrement = () => setQuantity((q) => Math.max(1, q - 1));

  const handleOrder = async () => {
    if (!product) return;
    const user = JSON.parse(localStorage.getItem('user')) || {};
    if (!user || !(user.id || user._id) || !user.token) {
      alert('Please login first!');
      navigate('/login');
      return;
    }

    try {
      setOrdering(true);
      setOrderStatus({ type: 'info', message: 'Placing order…' });
      const response = await axios.post(
        'http://localhost:5000/api/orders',
        {
          productId: product._id || product.id,
          firmId: product.firm,
          quantity,
          totalAmount: (product.price || 0) * quantity
        },
        {
          headers: { Authorization: `Bearer ${user.token}` }
        }
      );

      setOrderStatus({ type: 'success', message: 'Order placed successfully!' });
      console.log('Order response:', response.data);
    } catch (err) {
      console.error('Error placing order:', err.response?.data || err.message);
      setOrderStatus({ type: 'error', message: err.response?.data?.message || 'Error placing order' });
      if (err.response?.status === 401) {
        // token expired or invalid
        localStorage.removeItem('user');
      }
    } finally {
      setOrdering(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center py-20 text-gray-500">Loading...</div>;
  if (!product) return <div className="min-h-screen flex items-center justify-center py-20 text-red-500">Product not found.</div>;

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-20 bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-6xl bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left: Image */}
        <div className="relative flex items-center justify-center bg-gradient-to-br from-gray-100 to-white dark:from-gray-800 dark:to-gray-900 p-6">
          <img
            src={product.image}
            alt={product.name}
            className="w-full max-w-md rounded-xl shadow-lg object-cover"
            onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/600x400?text=No+Image'; }}
          />
          <div className="absolute top-4 left-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white/80 dark:bg-black/60 text-gray-800 dark:text-gray-100">{product.category}</span>
          </div>
        </div>

        {/* Right: Details */}
        <div className="p-8 sm:p-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100 leading-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-pink-500">{product.name}</span>
          </h2>

          <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">{product.description}</p>

          <div className="mt-6 flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Price</div>
              <div className="mt-1 text-2xl font-semibold text-indigo-600 dark:text-indigo-400">₹{product.price}</div>
            </div>

            <div className="flex items-center space-x-3">
              <label className="text-sm text-gray-500 dark:text-gray-300">Quantity</label>
              <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <button onClick={decrement} className="px-3 py-1 text-lg text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600">-</button>
                <input className="w-16 text-center bg-transparent py-2 outline-none" value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))} />
                <button onClick={increment} className="px-3 py-1 text-lg text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600">+</button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Total</div>
              <div className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">₹{(product.price * quantity).toFixed(2)}</div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate(-1)}
                className="px-4 py-2 rounded-md border border-gray-200 dark:border-gray-700 text-sm bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:shadow"
              >
                Back
              </button>

              <button
                onClick={handleOrder}
                disabled={ordering}
                className="inline-flex items-center px-5 py-2 rounded-md bg-gradient-to-r from-emerald-500 to-green-600 text-white text-sm font-medium hover:from-emerald-600 hover:to-green-700 disabled:opacity-60"
              >
                {ordering ? 'Placing...' : 'Place Order'}
              </button>
            </div>
          </div>

          {orderStatus && (
            <div className={`mt-6 text-sm ${orderStatus.type === 'error' ? 'text-red-500' : orderStatus.type === 'success' ? 'text-green-500' : 'text-gray-500'}`}>
              {orderStatus.message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductView;
