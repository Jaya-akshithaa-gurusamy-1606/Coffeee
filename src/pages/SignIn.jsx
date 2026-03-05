import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api";
import "./Auth.css";

export default function SignIn() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) =>
        setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        const result = await api.login(form.email, form.password);
        setLoading(false);          // always stop spinner before any navigation
        if (result.ok) {
            navigate("/products");
        } else {
            setError(result.message || "Invalid email or password.");
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-bg-blobs">
                <span className="blob b1" /><span className="blob b2" /><span className="blob b3" />
            </div>
            <div className="auth-card">
                <div className="auth-brand">
                    <span className="brand-icon">☕</span>
                    <h1 className="brand-name">Kaapiyum Kadhalum</h1>
                    <p className="brand-tagline">Sign in to your account</p>
                </div>
                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label htmlFor="email">Email Address</label>
                        <input id="email" type="email" name="email" placeholder="you@example.com"
                            value={form.email} onChange={handleChange} required autoComplete="email" />
                    </div>
                    <div className="auth-field">
                        <label htmlFor="password">Password</label>
                        <input id="password" type="password" name="password" placeholder="••••••••"
                            value={form.password} onChange={handleChange} required autoComplete="current-password" />
                    </div>
                    {error && <p className="auth-error">⚠️ {error}</p>}
                    <button className="auth-btn" type="submit" disabled={loading}>
                        {loading ? <span className="auth-spinner" /> : "Sign In →"}
                    </button>
                </form>
                <p className="auth-switch">
                    Don't have an account? <Link to="/signup">Create one</Link>
                </p>
            </div>
        </div>
    );
}
