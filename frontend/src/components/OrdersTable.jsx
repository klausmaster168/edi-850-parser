import React from "react";

function money(n) {
  return `$${Number(n || 0).toFixed(2)}`;
}

export default function OrdersTable({ orders, selectedPo, onSelect }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>PO #</th>
            <th>Customer (Sender)</th>
            <th>Ship-To</th>
            <th>Delivery Date</th>
            <th>Line Count</th>
            <th>Total Value</th>
            <th>Alerts</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            const hasAlerts = (o.validations || []).length > 0;
            const selected = o.poNumber === selectedPo;

            return (
              <tr
                key={o.poNumber}
                onClick={() => onSelect(o.poNumber)}
                style={{ cursor: "pointer", outline: selected ? "2px solid #2f6fed" : "none" }}
              >
                <td><b>{o.poNumber}</b></td>
                <td>{o.sender || "UNKNOWN"}</td>
                <td>{o.shipTo?.name ? `${o.shipTo.name} (${o.shipTo.code || "—"})` : "—"}</td>
                <td>{o.requestedDeliveryDate || <span className="muted">missing</span>}</td>
                <td>{o.lineItems?.length || 0}</td>
                <td>{money(o.totalValue)}</td>
                <td>{hasAlerts ? <span className="badge warn">⚠ {o.validations.length}</span> : <span className="muted">—</span>}</td>
              </tr>
            );
          })}

          {orders.length === 0 ? (
            <tr><td colSpan="7" className="muted" style={{ padding: 12 }}>No orders yet. Upload a file to parse.</td></tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
