const User = require("../models/User");
const Product = require("../models/Product");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register User
const register = async (req, res) => {
  const { username, email, password } = req.body;
  try {
    if (!username || !email || !password) {
      return res.status(400).json({ message: "username, email and password are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashPassword = await bcrypt.hash(password, 10);
    const user = new User({ username: String(username).trim(), email: normalizedEmail, password: hashPassword });
    await user.save();
    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    // Handle duplicate key error from Mongo (in case of race or index state)
    if (error && error.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    console.error("Error in register:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Login User
const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { 
        id: user._id,
        email: user.email,
        role: 'user'
      },
      process.env.JWT_SECRET || "jwt_secret",
      { expiresIn: "1h" }
    );

    // Send user info along with token
    res.status(200).json({ 
      success: true, 
      message: "Login successful", 
      token,
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        role: 'user'
      }
    });
  } catch (error) {
    console.error("Error in login:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all users
const list = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json({ users });
  } catch (error) {
    console.error("Error in list:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const getById = async (req, res) => {
  const id = req.params.id;
  try {
    const user = await User.findById(id).select("-password").populate("orders.products.product");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json({ user });
  } catch (error) {
    console.error("Error in getById:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Add order for a user
const addOrder = async (req, res) => {
  const userId = req.params.id;
  const { products } = req.body; // [{ productId, quantity }]

  if (!Array.isArray(products) || products.length === 0) {
    return res.status(400).json({ message: "products array is required" });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const productIds = products.map(p => p.productId);
    const dbProducts = await Product.find({ _id: { $in: productIds } });

    if (dbProducts.length !== products.length) {
      return res.status(400).json({ message: "One or more products not found" });
    }

    const orderProducts = [];
    let totalAmount = 0;

    for (const item of products) {
      const found = dbProducts.find(p => String(p._id) === String(item.productId));
      const quantity = Number(item.quantity) || 1;
      const priceNumber = parseFloat(found.price);
      if (Number.isNaN(priceNumber)) {
        return res.status(400).json({ message: `Invalid price for product ${found.name}` });
      }
      totalAmount += priceNumber * quantity;
      orderProducts.push({ product: found._id, quantity });
    }

    const newOrder = {
      products: orderProducts,
      totalAmount,
      status: 'pending',
      createdAt: new Date()
    };

    user.orders = user.orders || [];
    user.orders.push(newOrder);
    await user.save();

    const createdOrder = user.orders[user.orders.length - 1];
    res.status(201).json({ message: "Order created", order: createdOrder });
  } catch (error) {
    console.error("Error in addOrder:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get orders for a user
const getOrders = async (req, res) => {
  const userId = req.params.id;
  try {
    const user = await User.findById(userId).populate("orders.products.product");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ orders: user.orders });
  } catch (error) {
    console.error("Error in getOrders:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { register, login, list, getById, addOrder, getOrders };
