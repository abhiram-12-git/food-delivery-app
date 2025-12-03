import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const FirmOrders = () => {
  const { firmId } = useParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const user = JSON.parse(localStorage.getItem('user'));

  // Token validation function
  const isTokenValid = (token) => {
    try {
      const payload = token.split(".")[1];
      const decoded = JSON.parse(atob(payload));
      return decoded.exp * 1000 > Date.now(); // Compare expiration with current time
    } catch (err) {
      console.error("Token validation error:", err);
      return false;
    }
  };

  useEffect(() => {
    const fetchOrders = async () => {
      // Try both storage locations
      const userFromStorage = JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user') || 'null');
      
      if (!userFromStorage?.token) {
        console.log('No user token found');
        setError('Please login to view orders');
        setLoading(false);
        return;
      }

      // Check token validity
      if (!isTokenValid(userFromStorage.token)) {
        console.log('Token expired');
        localStorage.removeItem('user');
        sessionStorage.removeItem('user');
        alert('Your session has expired. Please login again.');
        window.location.href = '/login';
        return;
      }

      if (!firmId) {
        console.log('No firm ID provided');
        setError('Firm ID is required');
        setLoading(false);
        return;
      }

      try {
        console.log('Fetching orders with:', {
          firmId,
          userRole: userFromStorage.role,
          tokenPrefix: userFromStorage.token.substring(0, 10) + '...'
        });
        
        const response = await axios.get(`http://localhost:5000/api/orders/firm/${firmId}`, {
          headers: {
            'Authorization': `Bearer ${userFromStorage.token}`,
            'Content-Type': 'application/json'
          }
        });
        
        console.log('Server response:', response.data);
        
        if (Array.isArray(response.data)) {
          setOrders(response.data);
          setError(null);
        } else if (response.data && Array.isArray(response.data.orders)) {
          setOrders(response.data.orders);
          setError(null);
        } else {
          console.error('Unexpected response format:', response.data);
          setOrders([]);
          setError('Invalid response format from server');
        }
      } catch (err) {
        console.error('Error fetching firm orders:', {
          status: err.response?.status,
          statusText: err.response?.statusText,
          data: err.response?.data,
          message: err.message
        });
        
        // Handle specific error cases
        if (err.response?.status === 401) {
          localStorage.removeItem('user');
          sessionStorage.removeItem('user');
          alert('Session expired. Please login again.');
          window.location.href = '/login';
        } else if (err.response?.status === 403) {
          setError('You do not have permission to view these orders. Please make sure you are logged in as the correct vendor.');
        } else if (err.response?.status === 404) {
          setError('Firm not found. Please check the URL and try again.');
        } else if (!err.response) {
          setError('Network error. Please check your connection and try again.');
        } else {
          setError(err.response?.data?.message || 'Failed to fetch orders. Please try again later.');
        }
      } finally {
        setLoading(false);
      }
    };

    if (firmId) {
      fetchOrders();
    } else {
      setError('No firm ID provided');
      setLoading(false);
    }
  }, [firmId, user]);

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      preparing: 'bg-purple-100 text-purple-800',
      ready: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) return <div className="text-center py-8">Loading orders...</div>;
  if (error) return <div className="text-center py-8 text-red-600">{error}</div>;
  if (!orders.length) return <div className="text-center py-8">No orders found for this firm.</div>;

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/orders/${orderId}/status`,
        { status: newStatus },
        {
          headers: {
            'Authorization': `Bearer ${user.token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Update the order in the local state
      setOrders(orders.map(order => 
        order._id === orderId 
          ? { ...order, status: newStatus }
          : order
      ));

      // Automatically switch to the new status filter
      setFilterStatus(newStatus);

      // Show success message
      alert(`Order status updated to ${newStatus}`);

    } catch (err) {
      console.error('Error updating order status:', err);
      alert(err.response?.data?.message || 'Failed to update order status');
    }
  };

  const getAvailableStatuses = (currentStatus) => {
    const statusFlow = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['preparing', 'cancelled'],
      preparing: ['ready', 'cancelled'],
      ready: ['delivered', 'cancelled'],
      delivered: [],
      cancelled: []
    };

    return statusFlow[currentStatus] || [];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-8 transform hover:scale-[1.01] transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Manage Orders</h2>
              <p className="text-gray-600 dark:text-gray-400">Track and update your restaurant orders</p>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {orders.length} orders total
              </span>
            </div>
          </div>
        </div>

        {/* Filters and Search Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 mb-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            {/* Status Filter Pills */}
            <div className="flex-1 flex items-center gap-2 overflow-x-auto scrollbar-hide pb-2 sm:pb-0">
              {["all", "pending", "confirmed", "preparing", "ready", "delivered", "cancelled"].map((status) => {
                const count = orders.filter(order => 
                  status === 'all' ? true : order.status === status
                ).length;
                
                return (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`group flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all
                      ${filterStatus === status 
                        ? 'bg-blue-500 text-white shadow-md scale-105' 
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                  >
                    <span>{status === "all" ? "All Orders" : status.charAt(0).toUpperCase() + status.slice(1)}</span>
                    <span className={`inline-flex items-center justify-center px-2 py-1 text-xs font-bold rounded-full
                      ${filterStatus === status
                        ? 'bg-white bg-opacity-20 text-white'
                        : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* View Toggle Buttons */}
            <div className="hidden lg:flex items-center gap-2 px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
              <button
                className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300"
                title="Grid View"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button
                className="p-2 rounded bg-white dark:bg-gray-800 shadow-sm text-blue-600 dark:text-blue-400"
                title="List View"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
          {orders
            .filter(order => filterStatus === 'all' ? true : order.status === filterStatus)
            .map((order) => (
            <div key={order._id} 
              className="group bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden 
                       hover:shadow-xl dark:shadow-gray-900/30 transition-all duration-300
                       transform hover:scale-[1.02] hover:rotate-0">
              <div className="p-6">
                {/* Order Header */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      <span>Order #{order._id.slice(-6)}</span>
                      {order.status === 'pending' && (
                        <span className="flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-yellow-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span>
                        </span>
                      )}
                    </h3>
                    <div className="mt-2 space-y-2">
                      <div className="flex items-center gap-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          <span className="font-medium">{order.userId?.username || 'Anonymous'}</span>
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" 
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{new Date(order.createdAt).toLocaleString()}</span>
                        </p>
                      </div>
                      {/* Progress Timeline */}
                      <div className="flex items-center gap-2 mt-3">
                        {['pending', 'confirmed', 'preparing', 'ready', 'delivered'].map((step, index) => (
                          <React.Fragment key={step}>
                            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                              ${order.status === step 
                                ? 'bg-blue-500 text-white' 
                                : order.status === 'cancelled'
                                  ? 'bg-red-100 dark:bg-red-900/20 text-red-500'
                                  : index <= ['pending', 'confirmed', 'preparing', 'ready', 'delivered'].indexOf(order.status)
                                    ? 'bg-green-500 text-white'
                                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                              }`}>
                              {order.status === step ? (
                                <span className="animate-pulse">●</span>
                              ) : index <= ['pending', 'confirmed', 'preparing', 'ready', 'delivered'].indexOf(order.status) ? (
                                '✓'
                              ) : (
                                '○'
                              )}
                            </div>
                            {index < 4 && (
                              <div className={`flex-grow h-0.5 
                                ${index < ['pending', 'confirmed', 'preparing', 'ready', 'delivered'].indexOf(order.status)
                                  ? 'bg-green-500'
                                  : 'bg-gray-200 dark:bg-gray-700'}`} />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </div>
                   <div className="flex items-center gap-3">
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(order.status)}
                      transform transition-transform group-hover:scale-105`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>
                </div>

                {/* Order Details */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 mb-6 backdrop-blur-sm">
                  <div className="flex items-start space-x-4">
                    <div className="w-24 h-24 flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                      <img
                        src={order.productId?.image || "https://via.placeholder.com/96x96?text=No+Image"}
                        alt={order.productId?.name || 'Product'}
                        className="w-full h-full object-cover rounded-lg shadow-lg ring-2 ring-gray-200 dark:ring-gray-700"
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/96x96?text=No+Image";
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {order.productId?.name}
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Quantity</p>
                          <p className="text-sm font-bold text-gray-900 dark:text-white">{order.quantity}</p>
                        </div>
                        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Amount</p>
                          <p className="text-sm font-bold text-blue-600 dark:text-blue-400">₹{order.totalAmount}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status Update Section */}
                {getAvailableStatuses(order.status).length > 0 && (
                  <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
                    <div className="flex flex-wrap gap-2">
                      {getAvailableStatuses(order.status).map(newStatus => (
                        <button
                          key={newStatus}
                          onClick={() => updateOrderStatus(order._id, newStatus)}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all
                            transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800
                            ${newStatus === 'cancelled'
                              ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-md hover:shadow-lg'
                              : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg'
                            }`}
                        >
                          {newStatus === 'cancelled' ? (
                            <span className="flex items-center gap-2">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                              Cancel Order
                            </span>
                          ) : (
                            <span className="flex items-center gap-2">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                              </svg>
                              Mark as {newStatus}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {orders.filter(order => filterStatus === 'all' ? true : order.status === filterStatus).length === 0 && (
            <div className="col-span-full">
              <div className="text-center py-12 px-4 sm:px-6 lg:px-8">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                  </div>
                  <div className="relative flex justify-center">
                    <span className="px-3 bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400 text-sm">No orders found</span>
                  </div>
                </div>
                <div className="mt-6">
                  <svg className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No orders</h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {filterStatus === 'all' 
                      ? 'Orders will appear here when customers place them.'
                      : `No ${filterStatus} orders found. Check other status filters.`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FirmOrders;