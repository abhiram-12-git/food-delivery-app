const vendorController = require("../controllers/VendorController");
const resetController = require("../controllers/ResetPasswordController");
const express = require("express");

const router = express.Router();

router.post("/register", vendorController.vendorRegister);
router.post("/login", vendorController.vendorLogin);
router.post("/request-reset", resetController.requestReset);
router.post("/reset-password", resetController.resetPassword);
router.get("/all-vendors",vendorController.getAllvendors);
router.get("/get-vendorById/:id",vendorController.getVendorById);

module.exports = router;