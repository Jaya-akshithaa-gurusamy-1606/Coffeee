import { useNavigate, Link, useLocation } from "react-router-dom";
import { api } from "../api";
import "./Header.css";

export default function Header({ cartCount = 0 }) {
    const navigate = useNavigate();
    const location = useLocation();
    // Read fresh each render so sign-out reflects immediately
    const user = api.getUser();

    const handleSignOut = () => {
        api.clearUser();
        navigate("/");
    };

    const isActive = (path) => location.pathname === path;

    return (
        <header className="site-header">
            <div className="header-inner">
                <Link to="/products" className="header-logo">
                    <span className="header-logo-icon">☕</span>
                    <div>
                        <span className="header-brand">Kaapiyum Kadhalum</span>
                        <span className="header-tagline">Premium Coffee</span>
                    </div>
                </Link>

                <nav className="header-nav">
                    <Link to="/products" className={`nav-link ${isActive("/products") ? "active" : ""}`}>
                        Menu
                    </Link>
                    <Link to="/cart" className={`nav-link cart-link ${isActive("/cart") ? "active" : ""}`}>
                        🛒 Cart
                        {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                    </Link>
                </nav>

                <div className="header-user">
                    {user?.name && (
                        <span className="user-greeting">Hi, <strong>{user.name.split(" ")[0]}</strong></span>
                    )}
                    <button className="signout-btn" onClick={handleSignOut}>Sign Out</button>
                </div>
            </div>
        </header>
    );
}
