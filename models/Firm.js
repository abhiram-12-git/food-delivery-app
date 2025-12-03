const mongoose = require("mongoose");

const firmSchema = new mongoose.Schema(
  {
    firmName: {
      type: String,
      required: true,
      unique: true,
      trim: true, // ✅ avoids spaces issues in firm name
    },

    area: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: ["veg", "non-veg"], // ✅ should be a single value (not an array)
      required: true,
    },

    region: {
      type: String,
      enum: ["south_india", "north_india", "chinese", "bakery"],
      required: true,
    },

    offer: {
      type: String,
      default: "",
      trim: true,
    },

    // ✅ store image path as string like "/uploads/image.jpg"
    image: {
      type: String,
      default: "",
    },

    // ✅ vendor should reference the Vendor model (not User)
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
    },

    // ✅ relation with Product model
    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ],
  },
  {
    timestamps: true,
  }
);

// ✅ Prevent model overwrite in dev hot-reload
const Firm = mongoose.models.Firm || mongoose.model("Firm", firmSchema);

module.exports = Firm;
