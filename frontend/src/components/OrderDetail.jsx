import React from "react";

function money(n) {
  return `$${Number(n || 0).toFixed(2)}`;
}

export default function OrderDetail({ order }) {
  if (!order) return <div className="muted">Select an order from the table to view details.</div>;

  const validations = order.validations || [];

  return (
    <div>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <div className="muted" style={{ fontSize: 12 }}>PO Number</div>
          <div style={{ fontSize: 18, fontWeight: 800 }}>{order.poNumber}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="muted" style={{ fontSize: 12 }}>Total Value</div>
          <div style={{ fontSize: 18, fontWeight: 800 }}>{money(order.totalValue)}</div>
        </div>
      </div>

      <div className="detail">
        <div className="row">
          <div><span className="muted">Sender (Customer):</span> <b>{order.sender || "UNKNOWN"}</b></div>
          <div><span className="muted">Receiver:</span> <b>{order.receiver || "UNKNOWN"}</b></div>
        </div>

        <div className="row" style={{ marginTop: 8 }}>
          <div><span className="muted">PO Date:</span> <b>{order.poDate || "missing"}</b></div>
          <div><span className="muted">Requested Delivery:</span> <b>{order.requestedDeliveryDate || "missing"}</b></div>
          <div><span className="muted">CTT Line Count:</span> <b>{order.cttLineCount ?? "missing"}</b></div>
        </div>

        <div className="row" style={{ marginTop: 8 }}>
          <div><span className="muted">Ship-To:</span> <b>{order.shipTo?.name || "missing"}</b> <span className="muted">({order.shipTo?.code || "no code"})</span></div>
        </div>

        <hr />

        <div style={{ fontWeight: 700, marginBottom: 6 }}>Validation Alerts</div>
        {validations.length === 0 ? (
          <div className="muted">No alerts 🎉</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {validations.map((v, idx) => (
              <div key={idx} className={`badge ${v.type.includes("Mismatch") || v.type.includes("Missing") ? "warn" : "err"}`}>
                <b>{v.type}:</b> {v.message}
              </div>
            ))}
          </div>
        )}

        <hr />

        <div style={{ fontWeight: 700, marginBottom: 8 }}>Line Items</div>

        <div className="line-grid">
          {(order.lineItems || []).map((li) => (
            <div key={li.lineNumber} className="line-card">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div><b>Line {li.lineNumber}</b></div>
                <div><b>{money(li.lineTotal)}</b></div>
              </div>

              <div className="row" style={{ marginTop: 6 }}>
                <div><span className="muted">Buyer Part:</span> <b>{li.buyerPart || "—"}</b></div>
                <div><span className="muted">Vendor Part:</span> <b>{li.vendorPart || "—"}</b></div>
              </div>

              <div style={{ marginTop: 6 }}><span className="muted">Description:</span> <b>{li.description || "—"}</b></div>

              <div className="row" style={{ marginTop: 6 }}>
                <div><span className="muted">Qty:</span> <b style={{ color: li.qty === 0 ? "#b30000" : "#111" }}>{li.qty}</b></div>
                <div><span className="muted">UOM:</span> <b>{li.uom || "—"}</b></div>
                <div><span className="muted">Unit Price:</span> <b>{money(li.unitPrice)}</b></div>
              </div>
            </div>
          ))}

          {(order.lineItems || []).length === 0 ? <div className="muted">No line items parsed.</div> : null}
        </div>
      </div>
    </div>
  );
}
