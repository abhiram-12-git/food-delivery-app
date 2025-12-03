const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true, enum: ['veg', 'non-veg', 'dessert', 'drinks'] },
  image: { type: String }, // image URL is optional
  bestseller: { type: Boolean, default: false },
  firm: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Firm", 
    required: true,
  },
});

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

module.exports = Product;
