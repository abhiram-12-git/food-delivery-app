const Vendor = require("../models/Vendor");
const mongoose = require('mongoose');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { JWT_CONFIG, getSecretHash } = require("../config/jwt");

// Register Vendor
const vendorRegister = async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const vendorEmail = await Vendor.findOne({ email });
    if (vendorEmail) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashPassword = await bcrypt.hash(password, 10);
    const newVendor = new Vendor({
      username,
      email,
      password: hashPassword,
    });

    await newVendor.save();
    res.status(201).json({ message: "Vendor registered successfully" });
  } catch (error) {
    console.error("Error in vendorRegister:", error);
    console.error(error.stack);
    res.status(500).json({ message: "Server error" });
  }
};

// Login Vendor
const vendorLogin = async (req, res) => {
  const { email, password } = req.body;
  try {
    // Check DB connection state before running queries
    // readyState: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
    if (mongoose.connection.readyState !== 1) {
      console.error('Database not connected. Mongoose readyState=', mongoose.connection.readyState);
      return res.status(503).json({ message: 'Database not connected. Try again later.' });
    }
    const vendor = await Vendor.findOne({ email });
    if (!vendor || !(await bcrypt.compare(password, vendor.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // include vendor info in token and response
    const token = jwt.sign(
      { 
        id: vendor._id, 
        email: vendor.email, 
        role: 'vendor',
        firm: vendor.firm
      },
      JWT_CONFIG.secret,
      { expiresIn: JWT_CONFIG.expiresIn }
    );
    // log short hash of secret used for signing (safe)
    try {
      const crypto = require('crypto');
      const secretUsed = process.env.JWT_SECRET || "jwt_secret";
      const secretHash = crypto.createHash('sha256').update(String(secretUsed)).digest('hex').slice(0, 8);
      console.log(`Signing vendor token; using env secret: ${!!process.env.JWT_SECRET}; secretHash: ${secretHash}`);
    } catch (e) {
      console.log('Signing vendor token; unable to compute secret hash');
    }

    // Return vendor info along with token so client doesn't need an extra fetch
    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      vendor: {
        id: vendor._id,
        username: vendor.username,
        email: vendor.email,
        firm: vendor.firm || []
      }
    });
  } catch (error) {
    console.error("Error in vendorLogin:", error);
    console.error(error.stack);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all vendors
const getAllvendors = async (req, res) => {
  try {
    const vendors = await Vendor.find().populate("firm");
    const vendorFirmId = vendor.firm[0]._id;
    res.status(200).json({ vendors,vendorFirmId});
  } catch (error) {
    console.error("Error in getAllvendors:", error);
    console.error(error.stack);
    res.status(500).json({ message: "Server error" });
  }
};

// Get vendor by ID
const getVendorById = async (req, res) => {
  const vendorId = req.params.id;
  try {
    const vendor = await Vendor.findById(vendorId).populate("firm");
    if (!vendor) {
      return res.status(404).json({ error: "Vendor not found" });
    }
    res.status(200).json({ vendor });
  } catch (error) {
    console.error("Error in getVendorById:", error);
    console.error(error.stack);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { vendorRegister, vendorLogin, getAllvendors, getVendorById };
