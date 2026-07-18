import React from "react";

function money(n) {
  return `$${Number(n || 0).toFixed(2)}`;
}

export default function SummaryCards({ summary }) {
  if (!summary) return <div className="muted">No summary yet. Upload an EDI file to begin.</div>;

  return (
    <div>
      <div className="kpi-row">
        <div className="kpi">
          <div className="label">Total Orders</div>
          <div className="value">{summary.totalOrders}</div>
        </div>
        <div className="kpi">
          <div className="label">Total Lines</div>
          <div className="value">{summary.totalLines}</div>
        </div>
        <div className="kpi">
          <div className="label">Total Value</div>
          <div className="value">{money(summary.totalValue)}</div>
        </div>
        <div className="kpi">
          <div className="label">Customers (Senders)</div>
          <div className="value">{summary.byCustomer?.length || 0}</div>
        </div>
      </div>

      <hr />

      <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>Breakdown by Customer</div>
      <div className="table-wrap">
        <table style={{ minWidth: 600 }}>
          <thead>
            <tr>
              <th>Customer (Sender)</th>
              <th>Orders</th>
              <th>Lines</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            {(summary.byCustomer || []).map((c) => (
              <tr key={c.customer}>
                <td><b>{c.customer}</b></td>
                <td>{c.orders}</td>
                <td>{c.lines}</td>
                <td>{money(c.value)}</td>
              </tr>
            ))}
            {(!summary.byCustomer || summary.byCustomer.length === 0) ? (
              <tr><td colSpan="4" className="muted" style={{ padding: 12 }}>No data yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
