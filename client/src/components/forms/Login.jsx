import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// ✅ Safe JWT decoding + expiry check
const decodeJwt = (token) => {
  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    if (decoded.exp && Date.now() >= decoded.exp * 1000) return null;
    return decoded;
  } catch (err) {
    console.error("Failed to decode JWT:", err);
    return null;
  }
};

const Login = () => {
  const navigate = useNavigate();
  // If already logged in (valid token), redirect away from login
  useEffect(() => {
    try {
      const saved = localStorage.getItem('user') || sessionStorage.getItem('user');
      if (!saved) return;
      const user = JSON.parse(saved);
      const token = user?.token;
      if (!token) return;
      const decoded = decodeJwt(token);
      if (!decoded) return; // expired/invalid
      // Redirect based on role
      if (user.role === 'vendor') navigate('/home');
      else navigate('/u/home');
    } catch {
      // ignore and stay on login
    }
  }, [navigate]);
  const [form, setForm] = useState({ email: "", password: "" });
  const [role, setRole] = useState("vendor");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  

  // ✅ Auto-clear message after 3s
  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);


  // ✅ Handle login submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const endpoint =
        role === "vendor"
          ? "http://localhost:5000/api/vendors/login"
          : "http://localhost:5000/api/users/login";

      const res = await axios.post(endpoint, form);

      // ✅ Safely handle token
      const token = res.data?.token;
      if (!token) throw new Error("No token received from server.");

      const decoded = decodeJwt(token);
      if (!decoded) throw new Error("Invalid or expired token.");

    
      const userId = decoded.id || decoded.vendorId || decoded.userId;

      // Prefer vendor/user object returned by API if available (reduces extra fetches)
      const returnedUser = res.data?.user || res.data?.vendor || null;

      const storage = rememberMe ? localStorage : sessionStorage;
      const userObj = returnedUser
        ? {
            role,
            token,
            id: returnedUser.id || userId,
            username: returnedUser.username,
            email: returnedUser.email,
            firm: returnedUser.firm || []
          }
        : { role, token, id: userId };

      storage.setItem("user", JSON.stringify(userObj));

      setMessage({ type: "success", text: "✅ Login successful!" });

      
      setTimeout(() => {
        navigate(role === "vendor" ? "/home" : "/u/home");
      }, 600);
    } catch (err) {
      console.error("Login Error:", err);
      setMessage({
        type: "error",
        text:
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "❌ Login failed. Try again.",
      });
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="relative w-full max-w-md p-8 bg-gray-900 rounded-2xl shadow-2xl border border-gray-700">
        {/* Glow Effect */}
        <div className="absolute inset-0 -z-10 blur-2xl bg-gradient-to-r from-blue-500 to-purple-600 opacity-30 rounded-2xl"></div>

        <h2 className="text-3xl font-extrabold text-center mb-2 text-white">
          Welcome Back
        </h2>
        <p className="text-center text-gray-400 mb-6 text-sm">
          Sign in to continue to your account
        </p>

        {message.text && (
          <div
            className={`flex items-center justify-center gap-2 mb-6 p-4 rounded-lg text-sm font-medium ${
              message.type === "success"
                ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                : "bg-gradient-to-r from-red-500 to-rose-600 text-white"
            }`}
          >
            {message.type === "success" ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Role Selection */}
          <div className="relative">
            <svg className="w-5 h-5 absolute left-3 top-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <select
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200
                         outline-none appearance-none"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="vendor">Vendor</option>
              <option value="user">User</option>
            </select>
          </div>

          {/* Email Input */}
          <div className="relative">
            <svg className="w-5 h-5 absolute left-3 top-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <input
              type="email"
              placeholder="Email"
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white
                         placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         transition-all duration-200 outline-none"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          {/* Password Input */}
          <div className="relative">
            <svg className="w-5 h-5 absolute left-3 top-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full pl-10 pr-12 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white
                         placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         transition-all duration-200 outline-none"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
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

          {/* Remember Me */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
                className="w-4 h-4 border-gray-700 rounded bg-gray-800 text-blue-500 focus:ring-blue-500 focus:ring-offset-gray-900"
              />
              <label htmlFor="rememberMe" className="text-gray-400 text-sm hover:text-gray-300">
                Remember Me
              </label>
            </div>
            <a href="#" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
              Forgot Password?
            </a>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg font-semibold text-white 
                       bg-gradient-to-r from-blue-600 to-purple-600 
                       hover:from-blue-500 hover:to-purple-500
                       focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
                       focus:ring-offset-gray-900
                       transition-all duration-200 transform hover:scale-[1.02]
                       ${loading ? "opacity-70 cursor-not-allowed" : ""} 
                       flex items-center justify-center space-x-2`}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Logging in...</span>
              </>
            ) : (
              <>
                <span>Login</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </>
            )}
          </button>
        </form>

        {/* Google Sign-In removed */}

        {/* Register Link */}
        <p className="mt-6 text-center text-gray-400 text-sm">
          Don't have an account?{" "}
          <a href="/register" className="text-blue-400 hover:text-blue-300 transition-colors">
            Create one
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;
