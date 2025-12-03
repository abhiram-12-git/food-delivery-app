import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const FirmOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { firmId } = useParams();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const storedUser = JSON.parse(localStorage.getItem('user')) || {};
        const token = localStorage.getItem('token') || storedUser.token || storedUser?.token;
        if (!token) {
          setError('Authentication required. Please login to view orders.');
          setOrders([]);
          setLoading(false);
          return;
        }

        const response = await axios.get(`http://localhost:5000/api/orders/firm/${firmId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setOrders(response.data);
        setError(null);
      } catch (error) {
        console.error('Error fetching orders:', error.response?.data || error.message);
        if (error.response?.status === 401 || error.response?.status === 403) {
          setError('Your session has expired. Please login again.');
          localStorage.removeItem('user');
          setTimeout(() => {
            window.location.href = '/login';
          }, 2000);
        } else {
          setError('Failed to load orders. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (firmId) {
      fetchOrders();
    }
  }, [firmId]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('user')) || {};
      const token = localStorage.getItem('token') || storedUser.token || storedUser?.token;
      if (!token) {
        setError('Authentication required. Please login.');
        return;
      }

      await axios.patch(
        `http://localhost:5000/api/orders/${orderId}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Refresh orders after status update
      const response = await axios.get(`http://localhost:5000/api/orders/firm/${firmId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(response.data);
      setError(null);
    } catch (error) {
      console.error('Error updating order status:', error.response?.data || error.message);
      if (error.response?.status === 401 || error.response?.status === 403) {
        setError('Your session has expired. Please login again.');
        localStorage.removeItem('user');
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else {
        setError('Failed to update order status. Please try again.');
      }
    }
  };

  const getStatusOptions = () => {
    const allStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
    return allStatuses.filter((status, index) => 
      index <= allStatuses.indexOf('delivered') || status === 'cancelled'
    );
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-100',
      confirmed: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-100',
      preparing: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-100',
      ready: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-100',
      delivered: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-100',
      cancelled: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-100'
    };
    return colors[status] || 'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-100';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center max-w-lg w-full">
          <div className="animate-spin mb-6">
            <svg className="w-16 h-16 mx-auto text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-600 dark:text-gray-400">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 py-8 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                Manage Orders
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Track and update order statuses</p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-4 py-2 rounded-xl">
              <span className="text-lg font-semibold">{orders.length}</span>
              <span className="ml-1 text-sm">{orders.length === 1 ? 'Order' : 'Orders'}</span>
            </div>
          </div>
        </div>

        {error ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center">
            <div className="mb-6">
              <svg className="w-16 h-16 mx-auto text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Oops! Something went wrong</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all duration-200 gap-2 font-medium shadow-lg shadow-blue-500/20"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
            <div className="animate-pulse">
              <svg className="w-24 h-24 mx-auto text-gray-400 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" 
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="mt-6 text-xl font-semibold text-gray-900 dark:text-white">No orders yet</h3>
            <p className="mt-3 text-gray-500 dark:text-gray-400">Orders will appear here when customers place them</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order._id} 
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700">
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                        Order #{order._id.slice(-6)}
                      </h2>
                      <div className="mt-2 space-y-1">
                        <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          {order.userId?.username || order.userId?.name || order.userId?.email || 'Customer'}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                      className={`${getStatusColor(order.status)} rounded-xl px-4 py-2 text-sm font-medium border-0 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all duration-200`}
                    >
                      {getStatusOptions(order.status).map((status) => (
                        <option key={status} value={status}
                          className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                    <div className="flex items-start space-x-4">
                      <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden">
                        <img
                          src={
                            order.productId?.image
                              ? order.productId.image.startsWith('http')
                                ? order.productId.image
                                : order.productId.image.startsWith('/uploads/')
                                ? `http://localhost:5000${order.productId.image}`
                                : `http://localhost:5000/uploads/${order.productId.image.replace('/uploads/', '')}`
                              : 'https://via.placeholder.com/96x96?text=No+Image'
                          }
                          alt={order.productId?.name || 'Product'}
                          className="w-full h-full object-cover rounded-lg shadow-md transform hover:scale-105 transition-transform duration-200"
                          onError={(e) => {
                            console.error('Image failed to load:', order.productId?.image);
                            e.target.src = 'https://via.placeholder.com/96x96?text=No+Image';
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          {order.productId.name}
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-100 dark:border-gray-700">
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Quantity</p>
                            <p className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                              {order.quantity}
                            </p>
                          </div>
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-100 dark:border-gray-700">
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Amount</p>
                            <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                              ₹{order.totalAmount}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FirmOrders;