import { BrowserRouter, Routes, Route } from "react-router-dom";

import { CartProvider } from "./context/CartContext";

import MainLayout from "./components/layout/MainLayout";

import Home from "./pages/Home/Home";
import Shop from "./pages/Shop/Shop";
import ProductDetails from "./pages/ProductDetails/ProductDetails";
import Cart from "./pages/Cart/Cart";
import Checkout from "./pages/Checkout/Checkout";
import NotFound from "./pages/NotFound/NotFound";

import Admin from "./pages/Admin/Admin";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import Products from "./pages/Admin/Products";
import Collections from "./pages/Admin/Collections";
import Colors from "./pages/Admin/Colors";
import AdminLogin from "./pages/Admin/AdminLogin";
import AdminProtectedRoute from "./components/admin/AdminProtectedRoute";
import Orders from "./pages/Admin/Order";
import OrderSuccess from "./pages/Checkout/OrderSuccess";
function AdminSection({ title }) {
  return (
    <section className="p-5 md:p-10">
      <h2 className="text-2xl font-medium text-[#766C51]">
        {title}
      </h2>

      <p className="mt-2 text-sm text-[#A5A77D]">
        This section is under development.
      </p>
    </section>
  );
}

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>

          {/* Store Routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="*" element={<NotFound />} />
            <Route path="/order-success/:orderNumber" element={<OrderSuccess />} />
          </Route>

          {/* Admin Login */}
          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

          {/* Protected Admin Routes */}
          <Route element={<AdminProtectedRoute />}>
            <Route path="/admin" element={<Admin />}>
              <Route index element={<AdminDashboard />} />

              <Route path="products" element={<Products />} />

              <Route
                path="orders"
                element={<Orders />} />

              <Route path="collections" element={<Collections />} />

              <Route path="colors" element={<Colors />} />

              <Route
                path="customers"
                element={<AdminSection title="Customers" />}
              />

              <Route
                path="settings"
                element={<AdminSection title="Settings" />}
              />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;