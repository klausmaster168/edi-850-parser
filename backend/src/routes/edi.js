/**
 * routes/edi.js
 * -------------
 * API endpoints for EDI parsing + in-memory storage.
 */

const express = require("express");
const multer = require("multer");
const { parseEdi850 } = require("../parser");
const store = require("../store");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

router.post("/upload", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded. Use form-data field name 'file'." });
    }

    const raw = req.file.buffer.toString("utf-8");
    const orders = parseEdi850(raw);

    for (const o of orders) {
      if (!o.poNumber) {
        o.poNumber = `MISSING_PO_${Date.now()}`;
        o.validations.push({ type: "Missing PO", message: "BEG field 3 (PO number) missing; generated placeholder." });
      }
      store.upsertOrder(o);
    }

    return res.status(200).json({ message: `Parsed ${orders.length} purchase order(s). Stored in memory.`, orders });
  } catch (err) {
    console.error("Upload/parse failed:", err);
    return res.status(500).json({ message: "Server error parsing EDI file." });
  }
});

router.get("/orders", (req, res) => {
  try {
    const orders = store.getOrders({ customer: req.query.customer });
    return res.status(200).json(orders);
  } catch (err) {
    console.error("GET /orders failed:", err);
    return res.status(500).json({ message: "Server error fetching orders." });
  }
});

router.get("/orders/:poNumber", (req, res) => {
  try {
    const order = store.getOrderByPoNumber(req.params.poNumber);
    if (!order) return res.status(404).json({ message: `Order not found for PO number: ${req.params.poNumber}` });
    return res.status(200).json(order);
  } catch (err) {
    console.error("GET /orders/:poNumber failed:", err);
    return res.status(500).json({ message: "Server error fetching order." });
  }
});

router.get("/summary", (req, res) => {
  try {
    return res.status(200).json(store.getSummary());
  } catch (err) {
    console.error("GET /summary failed:", err);
    return res.status(500).json({ message: "Server error generating summary." });
  }
});

module.exports = router;
