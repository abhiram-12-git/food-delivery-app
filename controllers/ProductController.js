const Product = require("../models/Product.js");
const Firm = require("../models/Firm.js");

// ✅ Add Product
const addProduct = async (req, res) => {
  try {
    const { name, price, description, category, bestseller } = req.body;
    const firmId = req.params.firmId;

    // 🔹 Validate inputs
    if (!firmId) return res.status(400).json({ error: "Firm ID is required" });
    if (!name || !name.trim())
      return res.status(400).json({ error: "Product name is required" });
    if (!price || isNaN(price))
      return res.status(400).json({ error: "Valid product price is required" });
    if (!description || !description.trim())
      return res.status(400).json({ error: "Product description is required" });
    if (!category || !["veg", "non-veg", "dessert", "drinks"].includes(category))
      return res
        .status(400)
        .json({ error: "Category must be one of: veg, non-veg, dessert, drinks" });

    // 🔹 Optional image handling
    let imageUrl = "";
    if (req.file) {
      imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    }

    // 🔹 Find firm
    const firm = await Firm.findById(firmId);
    if (!firm) return res.status(404).json({ error: "Firm not found" });

    // 🔹 Check vendor ownership (if middleware sets req.vendorId)
    if (req.vendorId && String(firm.vendor) !== String(req.vendorId)) {
      return res
        .status(403)
        .json({ error: "You can only add products to your own firm" });
    }

    // 🔹 Create product
    const product = new Product({
      name: name.trim(),
      price: Number(price),
      description: description.trim(),
      category,
      bestseller: bestseller === true || bestseller === "true",
      image: imageUrl || "",
      firm: firm._id,
    });

    const savedProduct = await product.save();

    // 🔹 Update firm reference
    firm.products.push(savedProduct._id);
    await firm.save();

    res.status(201).json({
      message: "✅ Product added successfully",
      product: savedProduct,
    });
  } catch (error) {
    console.error("❌ Error adding product:", error);
    res.status(500).json({ message: error.message || "Server error" });
  }
};

// ✅ Get Firm by Vendor ID
const getFirmByVendorId = async (req, res) => {
  try {
    const vendorId = req.params.vendorId;
    const firm = await Firm.findOne({ vendor: vendorId });

    if (!firm)
      return res.status(404).json({ error: "No firm found for this vendor" });

    res.status(200).json({ firmId: firm._id });
  } catch (error) {
    console.error("❌ Error fetching firm:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get Products by Firm
const getProductByFirm = async (req, res) => {
  try {
    const firmId = req.params.firmId;
    const firm = await Firm.findById(firmId);
    if (!firm) return res.status(404).json({ error: "Firm not found" });

    const products = await Product.find({ firm: firmId }).sort({ createdAt: -1 });

    // ✅ Simplify response to match frontend expectations
    res.status(200).json(products);
  } catch (error) {
    console.error("❌ Error fetching products:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get All Products
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("firm", "firmName") // populate firmName so frontend can read product.firm.firmName
      .sort({ createdAt: -1 });

    res.status(200).json(products);
  } catch (error) {
    console.error("❌ Error fetching all products:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Delete Product
const deleteProductById = async (req, res) => {
  try {
    const { productId } = req.params;
    const deletedProduct = await Product.findByIdAndDelete(productId);

    if (!deletedProduct)
      return res.status(404).json({ error: "Product not found" });

    // 🔹 Remove product reference from Firm
    await Firm.updateOne(
      { _id: deletedProduct.firm },
      { $pull: { products: deletedProduct._id } }
    );

    res.status(200).json({ message: "✅ Product deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting product:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get Product by ID
const getProductById = async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId).populate('firm', 'firmName');
    
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.status(200).json(product);
  } catch (error) {
    console.error("❌ Error fetching product:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  addProduct,
  getFirmByVendorId,
  getProductByFirm,
  getAllProducts,
  deleteProductById,
  getProductById,
};
