import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, role }) => {
  const isTokenValid = (token) => {
    try {
      const payload = token.split(".")[1];
      const decoded = JSON.parse(atob(payload));
      return decoded.exp * 1000 > Date.now();
    } catch (err) {
      console.error("Token validation error:", err);
      return false;
    }
  };

  // Try to get user from both storage types
  let user = JSON.parse(localStorage.getItem("user") || "null");
  if (!user) {
    user = JSON.parse(sessionStorage.getItem("user") || "null");
  }

  // If no user or invalid/expired token → redirect to login
  if (!user || !user.token || !isTokenValid(user.token)) {
    console.log("No valid user session found");
    localStorage.removeItem("user");
    sessionStorage.removeItem("user");
    return <Navigate to="/login" replace />;
  }

  // If role is specified and doesn't match → redirect to appropriate home
  if (role && user.role !== role) {
    console.log(`Role mismatch. Required: ${role}, User role: ${user.role}`);
    return <Navigate to={user.role === "vendor" ? "/home" : "/u/home"} replace />;
  }

  // Log successful auth
  console.log(`Protected route access granted for ${user.role}`);
  return children;
};

export default ProtectedRoute;
