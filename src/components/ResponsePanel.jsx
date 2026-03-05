import "./ResponsePanel.css";

export default function ResponsePanel({ response }) {
    if (!response) return null;

    const isError = response.status === "ERROR" || !response.ok;
    const isSuccess = response.ok && response.status >= 200 && response.status < 300;

    const statusClass = isError ? "status-error" : isSuccess ? "status-success" : "status-warning";
    const statusLabel = isError ? "❌ Error" : isSuccess ? "✅ Success" : "⚠️ Warning";

    return (
        <div className={`response-panel ${statusClass}`}>
            <div className="response-header">
                <span className="response-label">Response Output</span>
                <span className={`status-chip ${statusClass}`}>
                    {statusLabel} — HTTP {response.status}
                </span>
            </div>
            <pre className="response-body">
                {JSON.stringify(response.data, null, 2)}
            </pre>
        </div>
    );
}
