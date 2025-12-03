const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const cors = require("cors");
const { connectDB } = require("./config/db");

// ✅ Load environment variables first
dotenv.config();

// ✅ Initialize app
const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ Connect MongoDB and wait for connection before starting server
(async () => {
  try {
    await connectDB();
  } catch (err) {
    console.error('Fatal: Could not connect to MongoDB. Exiting.');
    console.error(err);
    process.exit(1);
  }

  // ✅ Start server only after DB connected
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
})();

// ✅ Static folder for uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Import route files
const vendorRoutes = require("./routes/vendorRoute");
const firmRoutes = require("./routes/firmRoute");
const productRoutes = require("./routes/productsRoute");
const userRoutes = require("./routes/userRoute");
const orderRoutes = require("./routes/orderRoute");
const authRoutes = require("./routes/authRoute");

// ✅ Register routes with base paths
app.use("/api/vendors", vendorRoutes);
app.use("/api/firms", firmRoutes);
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);

// ✅ Health check route
app.get("/", (req, res) => {
  res.send("✅ API is running successfully...");
});

// ✅ Global error handler (optional but good practice)
app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err.message);
  res.status(500).json({ message: "Internal Server Error", error: err.message });
});

// Note: server is started after DB connects (see above)
