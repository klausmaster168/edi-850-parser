/**
 * server.js
 * ---------
 * Express backend entry point (port 5000).
 */

const express = require("express");
const cors = require("cors");
const ediRoutes = require("./routes/edi");

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => res.status(200).json({ status: "ok" }));
app.use("/api/edi", ediRoutes);

const PORT = 5000;
app.listen(PORT, () => console.log(`✅ EDI backend running at http://localhost:${PORT}`));
