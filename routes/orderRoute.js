const express = require("express");
const router = express.Router();
const OrderController = require('../controllers/Ordercontroller');
const verfiyToken = require('../middleware/verfiyToken');

// Get all orders (admin)
router.get("/", OrderController.getOrder);

// Get user's orders
router.get("/user/:userId", verfiyToken, OrderController.getUserOrders);

// Create order (requires authentication)
router.post("/", verfiyToken, OrderController.createOrder);

// Get orders for a specific firm
router.get("/firm/:firmId", verfiyToken, OrderController.getFirmOrders);

// Update order status (vendor only)
router.patch("/:orderId/status", verfiyToken, OrderController.updateOrderStatus);

router.get("/:id", OrderController.getOrderById);

router.delete("/:id", OrderController.deleteOrder);

module.exports = router;
