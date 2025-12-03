const express = require("express");
const path = require("path");
const FirmController = require("../controllers/FirmController");
const verifyToken = require("../middleware/verfiyToken");

const router = express.Router();


router.get("/", FirmController.getAllFirms); // Get all firms
router.get("/:id", FirmController.getFirmById); // Get firm by ID
router.get("/:id/products", FirmController.getFirmProducts); // Get firm products

/**
 * ✅ PROTECTED ROUTES (Require Vendor Token)
 */
router.post("/add-firm", verifyToken, FirmController.addFirm); // Add a new firm
router.put("/:firmId", verifyToken, FirmController.updateFirmById); // Update firm
router.delete("/:firmId", verifyToken, FirmController.deleteFirmById); // Delete firm



module.exports = router;
