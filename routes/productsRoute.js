const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const {
  addProduct,
  getFirmByVendorId,
  getProductByFirm,
  getAllProducts,
  deleteProductById,
  getProductById,
} = require("../controllers/ProductController.js");
const { verifyVendor } = require("../middleware/authMiddleware");

// ======================
// 🔹 Multer Configuration
// ======================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const fileTypes = /jpeg|jpg|png|webp/;
    const ext = path.extname(file.originalname).toLowerCase();
    if (fileTypes.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files (jpeg, jpg, png, webp) are allowed"));
    }
  },
});

// ======================
// 🔹 Routes
// ======================

// ✅ Add product (Vendor only)
router.post("/add/:firmId", verifyVendor, upload.single("image"), addProduct);

// ✅ Get all products (for admin or debugging)
router.get("/all", getAllProducts);

// ✅ Get firm ID by vendor ID
router.get("/firm-id/:vendorId", getFirmByVendorId);

// ✅ Get products by firm (for user or public)
router.get("/firm/:firmId", getProductByFirm);

// ✅ Delete product (Vendor only)
router.delete("/:productId", verifyVendor, deleteProductById);

// ✅ Get product by ID (public)
router.get("/:id", getProductById);

module.exports = router;
