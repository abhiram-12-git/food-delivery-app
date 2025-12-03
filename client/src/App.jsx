import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/forms/Login";
import Register from "./components/forms/Register";
import ForgotPassword from "./components/forms/ForgotPassword";
import ResetPassword from "./components/forms/ResetPassword";
import HomePage from "./pages/HomePage";
import FirmForm from "./components/forms/AddFirm";
import AddProductForm from "./components/forms/AddProduct";
import AllProducts from "./components/All-products";
import ProtectedRoute from "./components/ProtectRoute";
import UserHome from "./pages/UserHome";
import UserOrders from "./pages/UserOrders";
import FirmView from "./components/firmView"; 
import ProductView from "./components/productView"; 
import FirmOrders from "./components/FirmOrders";

function App() {
  return (
    <Router>
      <Routes>
  {/* Public routes */}
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  {/* Password reset routes (public) */}
  <Route path="/forgot-password" element={<ForgotPassword />} />
  <Route path="/reset-password/:role/:token" element={<ResetPassword />} />

        {/* Vendor routes */}
        <Route
          path="/home"
          element={
            <ProtectedRoute role="vendor">
              <HomePage />
            </ProtectedRoute>
          }
        >
          <Route path="add-firm" element={<FirmForm />} />
          <Route path="add-product" element={<AddProductForm />} />
          <Route path="products" element={<AllProducts />} />
        </Route>

        {/* User routes */}
        <Route
          path="/u/home"
          element={
            <ProtectedRoute role="user">
              <UserHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/firm/:id"
          element={
            <ProtectedRoute role="user">
              <FirmView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/product/:id"
          element={
            <ProtectedRoute role="user">
              <ProductView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/u/orders"
          element={
            <ProtectedRoute role="user">
              <UserOrders />
            </ProtectedRoute>
          }
        />

        {/* Vendor Orders Routes */}
        <Route
          path="/home"
          element={
            <ProtectedRoute role="vendor">
              <HomePage />
            </ProtectedRoute>
          }
        >
          {/* Nested under vendor home layout */}
          <Route
            path="firm/:firmId/orders"
            element={<FirmOrders />}
          />
          <Route
            path="orders/firm/:firmId"
            element={<FirmOrders />}
          />
        </Route>
        
        {/* Standalone firm orders routes */}
        <Route
          path="/firm/:firmId/orders"
          element={
            <ProtectedRoute role="vendor">
              <FirmOrders />
            </ProtectedRoute>
          }
        />

        {/* Default */}
        <Route path="*" element={<Login />} />
      </Routes>
    </Router>
  );
}

export default App;
