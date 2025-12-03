import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// small helper to decode JWT and check expiry
const decodeJwt = (token) => {
  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    if (decoded.exp && Date.now() >= decoded.exp * 1000) return null;
    return decoded;
  } catch {
    return null;
  }
};
import axios from "axios";
import { CheckCircle, XCircle } from "lucide-react";

const Register = () => {
  const navigate = useNavigate();

  // If already authenticated, don't show register page
  useEffect(() => {
    try {
      const saved = localStorage.getItem('user') || sessionStorage.getItem('user');
      if (!saved) return;
      const user = JSON.parse(saved);
      const token = user?.token;
      if (!token) return;
      const decoded = decodeJwt(token);
      if (!decoded) return;
      if (user.role === 'vendor') navigate('/home');
      else navigate('/u/home');
    } catch {
      // ignore
    }
  }, [navigate]);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [role, setRole] = useState("vendor"); // vendor | user
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({
    username: "",
    email: "",
    password: ""
  });

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Validate form fields
  const validateForm = () => {
    const newErrors = {
      username: "",
      email: "",
      password: ""
    };
    
    // Username validation
    if (formData.username.length < 3) {
      newErrors.username = "Username must be at least 3 characters long";
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    // Password validation
    if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long";
    } else if (!/\d/.test(formData.password)) {
      newErrors.password = "Password must contain at least one number";
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = "Password must contain at least one uppercase letter";
    }
    
    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== "");
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setMessage({ type: "error", text: "Please fix the errors before submitting" });
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const endpoint =
        role === "vendor"
          ? "http://localhost:5000/api/vendors/register"
          : "http://localhost:5000/api/users/register";

      const res = await axios.post(endpoint, formData);

      // Success message
      setMessage({ type: "success", text: res.data.message || "Registration successful! Please login." });

      // Clear form
      setFormData({ username: "", email: "", password: "" });
      setErrors({ username: "", email: "", password: "" });
    } catch (error) {
      console.error("Registration Error:", error);

      let errorMsg = "Server error";
      if (error.response?.data?.message) errorMsg = error.response.data.message;
      else if (error.message) errorMsg = error.message;

      setMessage({ type: "error", text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  // Auto-hide messages after 3 seconds
  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="relative w-full max-w-md p-8 bg-gray-900 rounded-2xl shadow-2xl border border-gray-700">
        {/* Glow Effect */}
        <div className="absolute inset-0 -z-10 blur-2xl bg-gradient-to-r from-indigo-500 to-pink-600 opacity-30 rounded-2xl"></div>

        {/* Title */}
        <h2 className="text-3xl font-extrabold text-center mb-6 text-white">
          Create an Account
        </h2>
        <p className="text-center text-gray-400 mb-8 text-sm">
          Join and start using the app
        </p>

        {/* Success/Error Message */}
        {message.text && (
          <div
            className={`flex items-center gap-3 mb-6 px-4 py-3 rounded-lg shadow-lg transition-all duration-500 ${
              message.type === "success"
                ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                : "bg-gradient-to-r from-red-500 to-rose-600 text-white"
            }`}
          >
            {message.type === "success" ? <CheckCircle size={20} /> : <XCircle size={20} />}
            <span className="text-sm font-medium">{message.text}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Role Selection */}
          <select
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="vendor">Vendor</option>
            <option value="user">User</option>
          </select>

          {/* Username */}
          <div className="space-y-1">
            <div className="relative">
              <svg className="w-5 h-5 absolute left-3 top-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
                required
                className={`w-full pl-10 pr-4 py-3 bg-gray-800 border rounded-lg text-white placeholder-gray-400 
                           outline-none transition-all duration-200
                           ${errors.username ? 'border-red-500 focus:ring-red-500' : 'border-gray-700 focus:ring-indigo-500'}
                           focus:ring-2 focus:border-transparent`}
              />
            </div>
            {errors.username && (
              <p className="text-sm text-red-500 ml-1">{errors.username}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1">
            <div className="relative">
              <svg className="w-5 h-5 absolute left-3 top-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
                className={`w-full pl-10 pr-4 py-3 bg-gray-800 border rounded-lg text-white placeholder-gray-400 
                           outline-none transition-all duration-200
                           ${errors.email ? 'border-red-500 focus:ring-red-500' : 'border-gray-700 focus:ring-indigo-500'}
                           focus:ring-2 focus:border-transparent`}
              />
            </div>
            {errors.email && (
              <p className="text-sm text-red-500 ml-1">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1">
            <div className="relative">
              <svg className="w-5 h-5 absolute left-3 top-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
                className={`w-full pl-10 pr-12 py-3 bg-gray-800 border rounded-lg text-white placeholder-gray-400 
                           outline-none transition-all duration-200
                           ${errors.password ? 'border-red-500 focus:ring-red-500' : 'border-gray-700 focus:ring-indigo-500'}
                           focus:ring-2 focus:border-transparent`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-300 transition-colors"
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-sm text-red-500 ml-1">{errors.password}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg font-semibold text-white 
                       bg-gradient-to-r from-indigo-600 to-pink-600 
                       hover:from-indigo-500 hover:to-pink-500 
                       transition duration-300 shadow-lg
                       ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        {/* Login Link */}
        <p className="mt-6 text-center text-gray-400 text-sm">
          Already have an account?{" "}
          <a
            href="/login"
            className="text-indigo-400 hover:underline hover:text-indigo-300"
          >
            Login
          </a>
        </p>
      </div>
    </div>
  );
};

export default Register;
