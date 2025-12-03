import React, { useState, useEffect, useRef } from "react";
import axios from "axios";

const AddProductForm = () => {
  const [form, setForm] = useState({
    name: "",
    price: "",
    description: "",
    category: "veg",
    bestseller: false,
    image: null,
    firmId: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  // Auto-hide message after 5 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("");
        setMessageType("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // Fetch firmId automatically for the logged-in vendor
  useEffect(() => {
    const fetchFirmId = async () => {
      const storedUser =
        localStorage.getItem("user") || sessionStorage.getItem("user");
      const user = storedUser ? JSON.parse(storedUser) : null;

      if (!user?.token) {
        setMessage("❌ Please login first.");
        setMessageType("error");
        return;
      }

      console.log("User data:", user); // Debug log

      if ((user?.role || "").toLowerCase() !== "vendor") {
        setMessage("❌ Only vendors can add products.");
        setMessageType("error");
        console.log("User role:", user?.role); // Debug log
        return;
      }

      const vendorId = user.id || user._id;
      console.log("Vendor ID:", vendorId); // Debug log
      if (!vendorId) {
        setMessage("❌ Cannot detect vendor ID.");
        setMessageType("error");
        return;
      }

      try {
        const res = await axios.get(
          `http://localhost:5000/api/products/firm-id/${vendorId}`,
          {
            headers: { Authorization: `Bearer ${user.token}` },
          }
        );

        if (res.data?.firmId) {
          setForm((prev) => ({ ...prev, firmId: res.data.firmId }));
        } else {
          setMessage("❌ No firm found. Please create your firm first.");
          setMessageType("error");
        }
      } catch (err) {
        console.error("Error fetching firmId:", err);
        setMessage("❌ Could not fetch firm ID. Please try again.");
        setMessageType("error");
      }
    };

    fetchFirmId();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    if (type === "file") {
      const file = files[0];
      if (file) {
        // Revoke previous preview URL if exists
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
        }
        const objectUrl = URL.createObjectURL(file);
        setForm({ ...form, image: file });
        setPreviewUrl(objectUrl);
      }
    } else {
      setForm({
        ...form,
        [name]: type === "checkbox" ? checked : value,
      });
    }
  };

  const fileInputRef = useRef(null);

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const removeImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl("");
    setForm((prev) => ({ ...prev, image: null }));
    // reset native file input
    if (fileInputRef.current) fileInputRef.current.value = null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.firmId) {
      setMessage("❌ Cannot detect firm ID. Please login as a vendor.");
      setMessageType("error");
      return;
    }

    if (!form.image) {
      setMessage("❌ Please select an image for the product.");
      setMessageType("error");
      return;
    }

    try {
      const storedUser =
        localStorage.getItem("user") || sessionStorage.getItem("user");
      const user = storedUser ? JSON.parse(storedUser) : null;

      if (!user?.token) {
        setMessage("❌ Please login first.");
        setMessageType("error");
        return;
      }

      const formData = new FormData();
      console.log("User data:", user); // Debug log
      formData.append("name", form.name.trim());
      formData.append("price", Number(form.price));
      formData.append("description", form.description.trim());
      formData.append("category", form.category);
      formData.append("bestseller", String(form.bestseller));
      if (form.image) {
        formData.append("image", form.image);
      }

      const res = await axios.post(
        `http://localhost:5000/api/products/add/${form.firmId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      setMessage(res.data?.message || "✅ Product added successfully!");
      setMessageType("success");

      // Reset form (keep firmId)
      setForm((prev) => ({
        name: "",
        price: "",
        description: "",
        category: "veg",
        bestseller: false,
        image: null,
        firmId: prev.firmId,
      }));
      setPreviewUrl("");
    } catch (err) {
      console.error("Error adding product:", {
        response: err.response?.data,
        status: err.response?.status,
        message: err.message
      });
      const apiMessage = err.response?.data?.message || err.response?.data?.error;
      const fullError = apiMessage || err.message || "❌ Failed to add product. Try again.";
      setMessage(fullError);
      setMessageType("error");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 relative p-4">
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

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 space-y-6 transition-all duration-300"
      >
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-6">
          Add New Product
        </h2>

        <div className="space-y-4">
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Product name"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent outline-none transition-all duration-300"
            required
          />

          <div className="relative">
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="Price"
              className="w-full px-4 py-3 pl-8 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent outline-none transition-all duration-300"
              required
            />
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400">₹</span>
          </div>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Product description"
            rows="3"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent outline-none transition-all duration-300 resize-none"
            required
          />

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

          {/* Image upload area (keeps existing improved preview) */}
          <div className="space-y-4">
            <div className="flex items-center justify-center w-full">
              <label className="flex flex-col w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-300 relative overflow-hidden">
                <div className="flex flex-col items-center justify-center pt-7 pointer-events-none">
                  <svg className="w-8 h-8 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="pt-1 text-sm tracking-wider text-gray-600 dark:text-gray-400">
                    Click to upload product image
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  required
                />
                {previewUrl && (
                  <div className="absolute inset-0">
                    <img src={previewUrl} alt="preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </label>
            </div>

            {previewUrl && (
              <div className="flex justify-between items-center gap-4">
                <div className="relative w-40 h-40 rounded-lg overflow-hidden shadow-md">
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-700 dark:text-gray-300">Selected image preview</p>
                  <div className="mt-3 flex gap-3">
                    <button
                      type="button"
                      onClick={removeImage}
                      className="inline-flex items-center px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
                    >
                      Remove Image
                    </button>
                    <span className="inline-flex items-center px-4 py-2 rounded-md bg-gray-100 dark:bg-gray-700 text-sm text-gray-700 dark:text-gray-200">
                      {form.image ? form.image.name : "-"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="bestseller"
              checked={form.bestseller}
              onChange={handleChange}
              className="form-checkbox h-5 w-5 text-yellow-500 dark:text-yellow-400 border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-yellow-500 dark:focus:ring-yellow-400"
            />
            <span className="ml-2 text-gray-700 dark:text-gray-300 flex items-center">
              <svg className="w-5 h-5 text-yellow-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              Mark as Bestseller
            </span>
          </label>

          <button
            type="submit"
            className="w-full py-3 px-4 text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.01] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
          >
            <span className="flex items-center justify-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Product
            </span>
          </button>
        </div>
      </form>
    </div>
  );

};

export default AddProductForm;
