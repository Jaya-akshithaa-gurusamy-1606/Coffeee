import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../api";
import Header from "../components/Header";
import "./Bill.css";

export default function Bill() {
    const { state } = useLocation();
    const navigate = useNavigate();
    const user = api.getUser();

    const items = state?.items ?? [];
    const subtotal = state?.subtotal ?? 0;
    const tax = state?.tax ?? 0;
    const total = state?.total ?? 0;
    const address = state?.address ?? "—";
    const method = state?.method ?? "cash";
    const orderId = state?.orderId ?? "—";
    const orderDate = state?.orderDate ?? new Date().toLocaleString();

    // Backend CartItem shape: { id, quantity, product: { id, name, basePrice } }
    const getName = (item) =>
        item.product?.name ?? item.productName ?? item.name ?? `Item #${item.product?.id ?? item.productId ?? item.id}`;
    const getPrice = (item) => parseFloat(
        item.product?.basePrice ?? item.price ?? item.productPrice ?? item.unitPrice ?? 0
    );
    const getQty = (item) => parseInt(item.quantity ?? item.qty ?? 1, 10);

    const methodLabel = { cash: "💵 Cash on Delivery", upi: "📱 UPI", card: "💳 Card" };

    const handlePrint = () => window.print();

    return (
        <div className="page-wrap">
            <Header cartCount={0} />
            <main className="bill-main">
                {/* Success Banner */}
                <div className="bill-success-banner">
                    <div className="check-circle">✓</div>
                    <div>
                        <h2>Order Confirmed!</h2>
                        <p>Thank you, <strong>{user?.name ?? "Customer"}</strong>! Your coffee is on its way ☕</p>
                    </div>
                </div>

                {/* Bill Card */}
                <div className="bill-card" id="bill-printable">
                    {/* Bill Header */}
                    <div className="bill-header">
                        <div className="bill-logo">
                            <span>☕</span>
                            <div>
                                <h1>Kaapiyum Kadhalum</h1>
                                <p>Premium Coffee</p>
                            </div>
                        </div>
                        <div className="bill-meta">
                            <p><strong>Order ID:</strong> {orderId}</p>
                            <p><strong>Date:</strong> {orderDate}</p>
                            <p><strong>Customer:</strong> {user?.name ?? "—"}</p>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="bill-divider">
                        <span>ORDER DETAILS</span>
                    </div>

                    {/* Items Table */}
                    <table className="bill-table">
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Qty</th>
                                <th>Unit Price</th>
                                <th>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, idx) => (
                                <tr key={idx}>
                                    <td>{getName(item)}</td>
                                    <td>{getQty(item)}</td>
                                    <td>{getPrice(item) > 0 ? `₹${getPrice(item).toFixed(2)}` : "—"}</td>
                                    <td>{getPrice(item) > 0 ? `₹${(getPrice(item) * getQty(item)).toFixed(2)}` : "—"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Totals */}
                    <div className="bill-totals">
                        <div className="bill-total-row"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
                        <div className="bill-total-row"><span>GST (5%)</span><span>₹{tax.toFixed(2)}</span></div>
                        <div className="bill-total-row grand"><span>Grand Total</span><span>₹{total.toFixed(2)}</span></div>
                    </div>

                    {/* Delivery & Payment */}
                    <div className="bill-divider"><span>DELIVERY & PAYMENT</span></div>
                    <div className="bill-delivery">
                        <div className="delivery-row">
                            <span className="dl-label">Delivery Address</span>
                            <span className="dl-value">{address}</span>
                        </div>
                        <div className="delivery-row">
                            <span className="dl-label">Payment Method</span>
                            <span className="dl-value">{methodLabel[method] ?? method}</span>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="bill-footer">
                        <p>☕ Thank you for choosing <strong>Kaapiyum Kadhalum</strong></p>
                        <p className="bill-footer-sub">Visit us again • Every sip tells a story</p>
                    </div>
                </div>

                {/* Actions */}
                <div className="bill-actions">
                    <button className="bill-btn-print" onClick={handlePrint}>🖨️ Print Bill</button>
                    <button className="bill-btn-home" onClick={() => navigate("/products")}>☕ Order Again</button>
                </div>
            </main>
        </div>
    );
}
