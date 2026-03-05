import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { api } from "./api";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Order from "./pages/Order";
import Bill from "./pages/Bill";

// Redirect to login if not authenticated
// BUG FIX: check id OR email so fallback-login users (id: null) aren't blocked
function PrivateRoute({ children }) {
  const user = api.getUser();
  const isAuthenticated = !!(user?.id ?? user?.email);
  return isAuthenticated ? children : <Navigate to="/" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />

        {/* Protected */}
        <Route path="/products" element={<PrivateRoute><Products /></PrivateRoute>} />
        <Route path="/cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
        <Route path="/order" element={<PrivateRoute><Order /></PrivateRoute>} />
        <Route path="/bill" element={<PrivateRoute><Bill /></PrivateRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;