import React, { useEffect, useMemo, useState } from "react";
import { uploadEdiFile, fetchOrders, fetchOrder, fetchSummary } from "./api";

import UploadArea from "./components/UploadArea.jsx";
import SummaryCards from "./components/SummaryCards.jsx";
import OrdersTable from "./components/OrdersTable.jsx";
import OrderDetail from "./components/OrderDetail.jsx";

export default function App() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const [summary, setSummary] = useState(null);
  const [orders, setOrders] = useState([]);

  const [customerFilter, setCustomerFilter] = useState("");
  const [selectedPo, setSelectedPo] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  async function refreshAll() {
    const [s, o] = await Promise.all([fetchSummary(), fetchOrders(customerFilter)]);
    setSummary(s);
    setOrders(o);

    if (selectedPo && !o.some((x) => x.poNumber === selectedPo)) {
      setSelectedPo("");
      setSelectedOrder(null);
    }
  }

  useEffect(() => {
    refreshAll().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchOrders(customerFilter)
      .then((o) => {
        setOrders(o);
        if (selectedPo && !o.some((x) => x.poNumber === selectedPo)) {
          setSelectedPo("");
          setSelectedOrder(null);
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerFilter]);

  async function handleFileSelected(file) {
    setMessage("");
    setBusy(true);
    try {
      const result = await uploadEdiFile(file);
      setMessage(result.message || "Upload complete.");
      await refreshAll();
    } catch (err) {
      const apiMsg = err?.response?.data?.message;
      setMessage(apiMsg || err.message || "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSelect(poNumber) {
    setSelectedPo(poNumber);
    setSelectedOrder(null);
    try {
      const o = await fetchOrder(poNumber);
      setSelectedOrder(o);
    } catch {
      setSelectedOrder(null);
    }
  }

  const customerOptions = useMemo(() => {
    const set = new Set(orders.map((o) => o.sender).filter(Boolean));
    return ["", ...Array.from(set).sort()];
  }, [orders]);

  return (
    <div className="container">
      <div className="header">
        <h1>EDI 850 Purchase Order Parser</h1>
        <div className="small">
          Backend: <code>http://localhost:5000</code> • Frontend: Vite dev server
        </div>
      </div>

      <div className="card" style={{ marginBottom: 12 }}>
        <UploadArea onFileSelected={handleFileSelected} busy={busy} />
        {message ? (
          <div style={{ marginTop: 10 }} className="muted">
            <b>Status:</b> {message}
          </div>
        ) : null}

        <div className="controls">
          <div className="control">
            <label>Filter by Customer (Sender)</label>
            <select value={customerFilter} onChange={(e) => setCustomerFilter(e.target.value)} disabled={busy}>
              {customerOptions.map((c) => (
                <option key={c || "all"} value={c}>{c || "All"}</option>
              ))}
            </select>
          </div>

          <div className="control">
            <label>Quick Reload</label>
            <button disabled={busy} onClick={() => refreshAll()}>Refresh</button>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 12 }}>
        <SummaryCards summary={summary} />
      </div>

      <div className="grid">
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <div style={{ fontWeight: 800 }}>Orders</div>
            <div className="muted">{orders.length} shown</div>
          </div>
          <OrdersTable orders={orders} selectedPo={selectedPo} onSelect={handleSelect} />
        </div>

        <div className="card">
          <div style={{ fontWeight: 800, marginBottom: 8 }}>Order Detail</div>
          <OrderDetail order={selectedOrder} />
        </div>
      </div>
    </div>
  );
}
