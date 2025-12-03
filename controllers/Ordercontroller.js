const Order = require("../models/Order");
const User = require("../models/User");
const Firm = require("../models/Firm");

// Get all orders
const getOrder = async (req, res) => {
  try {
    const orders = await Order.find().populate("userId", "name email address");
    res.status(200).json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};

// Create new order
const createOrder = async (req, res) => {
  try {
    const { productId, firmId, quantity, totalAmount } = req.body;
    
    // Get user ID from auth middleware or request body
    const userId = req.user?.id || req.body.userId;
    
    if (!userId) {
      return res.status(401).json({ message: "User authentication required" });
    }

    if (!productId || !firmId || !quantity || !totalAmount) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Validate that the user exists
    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({ message: "User not found" });
    }

    const newOrder = new Order({
      userId,
      productId,
      firmId,
      quantity,
      totalAmount,
      status: 'pending'
    });

    await newOrder.save();

    res.status(201).json({ message: "Order placed successfully", order: newOrder });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: "Failed to create order", error: error.message });
  }
};

// Get a single order by ID
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("userId", "name email address");
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch order", error: error.message });
  }
};

// Delete an order
const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.status(200).json({ message: "Order deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete order", error: error.message });
  }
};

// Get orders for a specific user
const getUserOrders = async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Verify if the requesting user is accessing their own orders
    if (req.user.id !== userId) {
      return res.status(403).json({ message: "Unauthorized access to orders" });
    }

    console.log('Fetching orders for userId:', userId); // Debug log

    const orders = await Order.find({ userId })
      .populate({
        path: 'productId',
        select: 'name price image description'
      })
      .populate({
        path: 'firmId',
        select: 'name'
      })
      .sort({ createdAt: -1 });

    console.log('Found orders:', orders); // Debug log

    if (!orders) {
      return res.status(200).json([]);
    }

    res.status(200).json(orders);
  } catch (error) {
    console.error("Error fetching user orders:", error);
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};

// Get orders for a specific firm
const getFirmOrders = async (req, res) => {
  try {
    const { firmId } = req.params;
    console.log('Getting orders for firm:', firmId);
    console.log('User from token:', req.user);
    
    // Find the firm and verify it exists
    const firm = await Firm.findById(firmId);
    if (!firm) {
      console.log('Firm not found:', firmId);
      return res.status(404).json({ message: "Firm not found" });
    }
    console.log('Found firm:', { 
      id: firm._id, 
      name: firm.firmName,
      vendorId: firm.vendor
    });

    // If the request is from a vendor, verify they own the firm
    if (req.user.role === 'vendor') {
      console.log('Checking vendor authorization:', {
        requestingUserId: req.user.id,
        firmVendorId: firm.vendor.toString()
      });
      
      if (firm.vendor.toString() !== req.user.id) {
        return res.status(403).json({ 
          message: "Unauthorized access to firm orders",
          details: "You can only view orders for your own firm"
        });
      }
    }

    // Find all orders for this firm
    const orders = await Order.find({ firmId })
      .populate('userId', 'username email')
      .populate('productId', 'name price image description')
      .populate('firmId', 'firmName area')
      .sort({ createdAt: -1 });

    console.log(`Found ${orders.length} orders for firm ${firmId}`);

    // Transform orders to ensure consistent format
    const formattedOrders = orders.map(order => ({
      _id: order._id,
      userId: order.userId,
      productId: order.productId,
      firmId: order.firmId,
      quantity: order.quantity,
      totalAmount: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    }));

    res.status(200).json(formattedOrders);
  } catch (error) {
    console.error("Error fetching firm orders:", error);
    res.status(500).json({ 
      message: "Failed to fetch firm orders", 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    console.log('Updating order status:', {
      orderId,
      newStatus: status,
      userId: req.user?.id,
      userRole: req.user?.role
    });

    // Validate status
    const validStatuses = ["pending", "confirmed", "preparing", "ready", "delivered", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: "Invalid status",
        validStatuses
      });
    }

    // Find the order and populate firm details
    const order = await Order.findById(orderId)
      .populate({
        path: 'firmId',
        select: 'vendor firmName',
        populate: {
          path: 'vendor',
          select: '_id'
        }
      });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    console.log('Found order:', {
      orderId: order._id,
      firmId: order.firmId?._id,
      vendorId: order.firmId?.vendor?._id,
      currentStatus: order.status
    });

    // Verify vendor owns the firm
    if (!order.firmId?.vendor?._id) {
      return res.status(400).json({ 
        message: "Order's firm or vendor information is missing"
      });
    }

    if (order.firmId.vendor._id.toString() !== req.user.id) {
      return res.status(403).json({ 
        message: "Unauthorized: You can only update orders for your own firm",
        details: "Vendor ID mismatch"
      });
    }

    // Validate status transition
    const isValidTransition = validateStatusTransition(order.status, status);
    if (!isValidTransition.valid) {
      return res.status(400).json({ 
        message: "Invalid status transition",
        details: isValidTransition.message
      });
    }

    // Update the status
    order.status = status;
    await order.save();

    console.log('Order status updated successfully:', {
      orderId: order._id,
      oldStatus: order.status,
      newStatus: status
    });

    res.status(200).json({ 
      message: `Order status updated to ${status} successfully`,
      order: {
        _id: order._id,
        status: order.status,
        firmId: order.firmId._id,
        firmName: order.firmId.firmName,
        updatedAt: order.updatedAt
      }
    });

  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ 
      message: "Failed to update order status",
      error: error.message
    });
  }
};

// Helper function to validate status transitions
const validateStatusTransition = (currentStatus, newStatus) => {
  // Define valid transitions
  const validTransitions = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['preparing', 'cancelled'],
    preparing: ['ready', 'cancelled'],
    ready: ['delivered', 'cancelled'],
    delivered: [], // Terminal state
    cancelled: [] // Terminal state
  };

  if (!validTransitions[currentStatus]?.includes(newStatus)) {
    return {
      valid: false,
      message: `Cannot change order status from ${currentStatus} to ${newStatus}`
    };
  }

  return { valid: true };
};

module.exports = {
  getOrder,
  createOrder,
  getOrderById,
  deleteOrder,
  getUserOrders,
  getFirmOrders,
  updateOrderStatus
};
