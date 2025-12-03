const Firm = require("../models/Firm");
const Vendor = require("../models/Vendor");
const multer = require("multer");
const path = require("path");

// ✅ Multer storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    // add timestamp + extension for uniqueness
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

/**
 * @desc Add new firm
 */
const addFirm = async (req, res) => {
  try {
    const { firmName, area, category, region, offer } = req.body;
    // ✅ Always store image path with '/uploads/' prefix
    const image = req.file ? `/uploads/${req.file.filename}` : "";

    const vendor = await Vendor.findById(req.vendorId);
    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    if (vendor.firm.length > 0) {
      return res.status(400).json({ message: "Vendor can have only one firm" });
    }

    const firm = new Firm({
      firmName,
      area,
      category,
      region,
      offer,
      image,
      vendor: vendor._id,
    });

    const savedFirm = await firm.save();

    vendor.firm.push(savedFirm._id);
    await vendor.save();

    return res
      .status(200)
      .json({ message: "Firm added successfully", firm: savedFirm });
  } catch (error) {
    console.error("Add firm error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc Get all firms
 */
const getAllFirms = async (req, res) => {
  try {
    const firms = await Firm.find().populate("vendor", "name email");
    res.status(200).json(firms);
  } catch (error) {
    console.error("Get firms error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc Get firm by ID
 */
const getFirmById = async (req, res) => {
  try {
    const { id } = req.params;
    const firm = await Firm.findById(id).populate("vendor", "name email");

    if (!firm) {
      return res.status(404).json({ message: "Firm not found" });
    }

    res.status(200).json(firm);
  } catch (error) {
    console.error("Get firm by ID error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc Delete firm
 */
const deleteFirmById = async (req, res) => {
  try {
    const { firmId } = req.params;
    const deletedFirm = await Firm.findByIdAndDelete(firmId);

    if (!deletedFirm) {
      return res.status(404).json({ error: "Firm not found" });
    }

    await Vendor.updateOne(
      { _id: deletedFirm.vendor },
      { $pull: { firm: firmId } }
    );

    res.status(200).json({ message: "Firm deleted successfully" });
  } catch (error) {
    console.error("Delete firm error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc Update firm
 */
const updateFirmById = async (req, res) => {
  try {
    const { firmId } = req.params;
    const { firmName, area, category, region, offer } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : undefined;

    const firm = await Firm.findById(firmId);
    if (!firm) {
      return res.status(404).json({ message: "Firm not found" });
    }

    if (firm.vendor.toString() !== req.vendorId) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this firm" });
    }

    if (firmName) firm.firmName = firmName;
    if (area) firm.area = area;
    if (category) firm.category = category;
    if (region) firm.region = region;
    if (offer) firm.offer = offer;
    if (image) firm.image = image;

    const updatedFirm = await firm.save();

    res.status(200).json({
      message: "Firm updated successfully",
      firm: updatedFirm,
    });
  } catch (error) {
    console.error("Update firm error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc Get firm products
 */
const getFirmProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const firm = await Firm.findById(id).populate("products");

    if (!firm) {
      return res.status(404).json({ message: "Firm not found" });
    }

    res.status(200).json(firm.products);
  } catch (error) {
    console.error("Get firm products error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  addFirm: [upload.single("image"), addFirm],
  getAllFirms,
  getFirmById,
  deleteFirmById,
  getFirmProducts,
  updateFirmById: [upload.single("image"), updateFirmById],
};
