import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AddToCart from "../components/AddToCart";
import GetCart from "../components/GetCart";
import GetProducts from "../components/GetProducts";
import ResponsePanel from "../components/ResponsePanel";
import "../App.css";

export default function ApiTester() {
    const navigate = useNavigate();
    const [response, setResponse] = useState(null);

    return (
        <div className="app">
            {/* Header */}
            <header className="app-header">
                <div className="header-inner">
                    <div className="logo">
                        <span className="logo-icon">☕</span>
                        <div>
                            <h1 className="app-title">Kaapiyum Kadhalum</h1>
                            <p className="app-subtitle">API Debug Console · localhost:8080</p>
                        </div>
                    </div>
                    <div className="header-right">
                        <div className="status-dot-wrap">
                            <span className="status-dot" />
                            <span className="status-text">Backend: <strong>:8080</strong></span>
                        </div>
                        <button className="signout-btn" onClick={() => navigate("/")}>
                            Sign Out
                        </button>
                    </div>
                </div>
            </header>

            <main className="main-content">
                <section className="api-grid">
                    <AddToCart onResponse={setResponse} />
                    <GetCart onResponse={setResponse} />
                    <GetProducts onResponse={setResponse} />
                </section>

                <section className="response-section">
                    {response ? (
                        <ResponsePanel response={response} />
                    ) : (
                        <div className="response-empty">
                            <span className="empty-icon">🫙</span>
                            <p>Send a request to see the response here</p>
                        </div>
                    )}
                </section>
            </main>

            <footer className="app-footer">
                <p>☕ Kaapiyum Kadhalum · Built with React + Vite</p>
            </footer>
        </div>
    );
}
