import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api";
import "./Auth.css";

export default function SignUp() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) =>
        setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        if (form.password !== form.confirm) {
            setError("Passwords do not match.");
            return;
        }
        if (form.password.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }
        setLoading(true);
        const result = await api.register(form.name, form.email, form.password);
        setLoading(false);          // stop spinner before navigation
        if (result.ok) {
            navigate("/products");
        } else {
            setError(result.message || "Registration failed. Please try again.");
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
                    <p className="brand-tagline">Create your account</p>
                </div>
                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label htmlFor="name">Full Name</label>
                        <input id="name" type="text" name="name" placeholder="Your Name"
                            value={form.name} onChange={handleChange} required autoComplete="name" />
                    </div>
                    <div className="auth-field">
                        <label htmlFor="email">Email Address</label>
                        <input id="email" type="email" name="email" placeholder="you@example.com"
                            value={form.email} onChange={handleChange} required autoComplete="email" />
                    </div>
                    <div className="auth-field">
                        <label htmlFor="password">Password</label>
                        <input id="password" type="password" name="password" placeholder="At least 8 characters"
                            value={form.password} onChange={handleChange} required minLength={8} autoComplete="new-password" />
                    </div>
                    <div className="auth-field">
                        <label htmlFor="confirm">Confirm Password</label>
                        <input id="confirm" type="password" name="confirm" placeholder="Repeat your password"
                            value={form.confirm} onChange={handleChange} required autoComplete="new-password" />
                    </div>
                    {error && <p className="auth-error">⚠️ {error}</p>}
                    <button className="auth-btn" type="submit" disabled={loading}>
                        {loading ? <span className="auth-spinner" /> : "Create Account →"}
                    </button>
                </form>
                <p className="auth-switch">
                    Already have an account? <Link to="/">Sign in</Link>
                </p>
            </div>
        </div>
    );
}
