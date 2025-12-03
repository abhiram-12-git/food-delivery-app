import React, { useState, useEffect } from "react";
import axios from "axios";

const FirmForm = () => {
  const [form, setForm] = useState({
    firmName: "",
    area: "",
    category: "veg",
    region: "south_india",
    offer: "",
    image: null,
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  // 🕒 Auto-hide message after 5s
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("");
        setMessageType("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // 🖼️ Generate preview when user selects image
  useEffect(() => {
    if (form.image) {
      const objectUrl = URL.createObjectURL(form.image);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setPreviewUrl("");
    }
  }, [form.image]);

  // 🔐 Check authentication
  useEffect(() => {
    const savedUser =
      JSON.parse(localStorage.getItem("user") || "{}") ||
      JSON.parse(sessionStorage.getItem("user") || "{}");

    if (!savedUser?.token) {
      setMessage("❌ Please login first to add a firm.");
      setMessageType("error");
      return;
    }

    if (savedUser.role !== "vendor") {
      setMessage("❌ Only vendors can add firms.");
      setMessageType("error");
      return;
    }

    // If vendor already has a firm, block form and show message
    if (savedUser.firm && Array.isArray(savedUser.firm) && savedUser.firm.length > 0) {
      setMessage("✅ You already have a firm registered. To update it, go to the Firm Details page.");
      setMessageType("success");
    }
  }, []);

  // 📝 Handle input change
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setForm({ ...form, image: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  // 🚀 Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    const userData =
      JSON.parse(localStorage.getItem("user") || "{}") ||
      JSON.parse(sessionStorage.getItem("user") || "{}");

    if (!userData?.token) {
      setMessage("❌ Please login first to add a firm.");
      setMessageType("error");
      return;
    }
    if (userData.role !== "vendor") {
      setMessage("❌ Only vendors can add firms.");
      setMessageType("error");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("firmName", form.firmName);
      formData.append("area", form.area);
      formData.append("category", form.category);
      formData.append("region", form.region);
      if (form.offer) formData.append("offer", form.offer);
      if (form.image) formData.append("image", form.image);

      // correct API path (uses /api prefix)
      const res = await axios.post(
        "http://localhost:5000/api/firms/add-firm",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${userData.token}`,
          },
        }
      );

      setMessage(res.data?.message || "✅ Firm added successfully!");
      setMessageType("success");

      // Reset form
      setForm({
        firmName: "",
        area: "",
        category: "veg",
        region: "south_india",
        offer: "",
        image: null,
      });
      setPreviewUrl("");
    } catch (err) {
      console.error("Error adding firm:", err);
      const apiMessage =
        err.response?.data?.message || err.response?.data?.error;
      setMessage(apiMessage || "❌ Failed to add firm. Try again.");
      setMessageType("error");

      if (err.response?.status === 401) {
        localStorage.removeItem("user");
        sessionStorage.removeItem("user");
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 relative p-4">
      {/* ✅ Message Notification */}
      {message && (
        <div
          className={`fixed top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg shadow-lg text-center font-medium text-sm transition-all duration-300 ${
            messageType === "success"
              ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 border border-green-300 dark:border-green-600"
              : "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-100 border border-red-300 dark:border-red-600"
          }`}
        >
          {message}
        </div>
      )}

      {/* ✅ Form */}
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 space-y-6 transition-all duration-300"
      >
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-8">
          Add Your Restaurant
        </h2>

        <div className="space-y-6">
          <div>
            <input
              type="text"
              name="firmName"
              value={form.firmName}
              onChange={handleChange}
              placeholder="Restaurant name"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent outline-none transition-all duration-300"
              required
            />
          </div>

          <div>
            <input
              type="text"
              name="area"
              value={form.area}
              onChange={handleChange}
              placeholder="Location area"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent outline-none transition-all duration-300"
              required
            />
          </div>

          {/* ✅ Category Radio Buttons */}
          <div className="flex gap-8">
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="category"
                value="veg"
                checked={form.category === "veg"}
                onChange={handleChange}
                className="form-radio h-5 w-5 text-green-600 dark:text-green-500 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400"
              />
              <span className="ml-2 text-gray-700 dark:text-gray-300">Veg</span>
            </label>
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="category"
                value="non-veg"
                checked={form.category === "non-veg"}
                onChange={handleChange}
                className="form-radio h-5 w-5 text-red-600 dark:text-red-500 border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-red-500 dark:focus:ring-red-400"
              />
              <span className="ml-2 text-gray-700 dark:text-gray-300">Non-Veg</span>
            </label>
          </div>

          {/* ✅ Region Dropdown */}
          <select
            name="region"
            value={form.region}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent outline-none transition-all duration-300"
            required
          >
            <option value="south_india">South Indian Cuisine</option>
            <option value="north_india">North Indian Cuisine</option>
            <option value="chinese">Chinese Cuisine</option>
            <option value="bakery">Bakery & Desserts</option>
          </select>

          <div>
            <input
              type="text"
              name="offer"
              value={form.offer}
              onChange={handleChange}
              placeholder="Special offer (optional)"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent outline-none transition-all duration-300"
            />
          </div>

          {/* ✅ Image Upload with Preview */}
          <div className="space-y-4">
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300">
                <div className="flex flex-col items-center justify-center pt-7">
                  <svg className="w-8 h-8 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="pt-1 text-sm tracking-wider text-gray-600 dark:text-gray-400 group-hover:text-gray-600">
                    Upload restaurant image
                  </p>
                </div>
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleChange}
                  className="opacity-0"
                  required
                />
              </label>
            </div>
            {previewUrl && (
              <div className="relative w-full h-48 rounded-lg overflow-hidden">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 px-4 text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.01] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
        >
          <span className="flex items-center justify-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Restaurant
          </span>
        </button>
      </form>
    </div>
  );
};

export default FirmForm;
