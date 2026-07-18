# EDI 850 Purchase Order Parser

A full-stack tool that ingests raw **EDI 850 (X12 Purchase Order)** files — the format
manufacturers and suppliers actually exchange orders in — and turns them into a clean,
validated, human-readable view. Upload a file, get structured purchase orders with line
items, totals, and **automatic data-quality flags**.

Built from real ERP/manufacturing experience: EDI is how trading partners send POs, and
the messy part is never the happy path — it's the missing dates, zero-quantity lines, and
control totals that don't add up. This parser surfaces exactly those.

```
React + Vite  ──upload──▶  Express API  ──▶  EDI 850 parser  ──▶  validated orders (in-memory)
```

## What it does

- **Parses X12 EDI 850** — splits on segment (`~`) and element (`*`) separators and reads
  the segments that matter: `ISA` (sender/receiver), `ST*850` (PO boundary), `BEG`
  (PO number + date), `DTM*002` (requested delivery), `N1*ST` (ship-to), `PO1`
  (line: qty, UOM, unit price, buyer/vendor part #), `PID*F` (description), `CTT`
  (line-count control total), `SE` (PO end).
- **Computes totals** — per-line `qty × unit price` and a rounded order total.
- **Validates automatically** — every parsed PO is checked for:
  - missing/invalid PO date or requested delivery date,
  - zero-quantity line items,
  - **CTT mismatch** — when the declared line count doesn't match the lines actually parsed,
  - missing PO number (a placeholder is generated and flagged).
- **Frontend** — drag-and-drop upload, summary KPI cards, an orders table, and a detail
  view with per-order line items and validation warnings.

## Why it's built this way

- **The parser is a pure function** (`backend/src/parser.js`): raw text in → structured
  orders out, with no I/O or framework coupling. That makes the tricky logic trivially
  testable and reusable by a batch job or a different transport.
- **In-memory store, no database.** The point of this project is the *parsing and
  validation*, so it stays dependency-light — swap `store.js` for a real DB and the API
  is unchanged.
- **Validation is first-class, not an afterthought.** In EDI integrations, catching a bad
  order before it hits the ERP is the whole value; the sample files include deliberate
  anomalies (a zero-qty line, a missing date) so the flags are visible on the first run.

## Project structure

```
backend/
  src/
    server.js          Express app (port 5000)
    routes/edi.js      POST /api/edi/upload (multipart) + list/detail endpoints
    parser.js          the X12 EDI 850 parser (pure function)
    store.js           in-memory order store
    utils.js           safe trim / number / YYYYMMDD date / money rounding
frontend/
  src/
    App.jsx            upload → table → detail flow
    components/        UploadArea, SummaryCards, OrdersTable, OrderDetail
sample_orders*.edi     example POs (with planted data-quality issues)
big_orders_*.edi       larger multi-PO files
```

## Run it

**Backend**
```bash
cd backend
npm install
npm run dev        # http://localhost:5000  (GET /api/health → {status:"ok"})
```

**Frontend**
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

Then drag one of the `sample_orders*.edi` files onto the upload area and watch the parsed
orders, totals, and validation flags appear.

## Tech stack

- **Backend:** Node.js · Express · Multer (file upload)
- **Frontend:** React · Vite · Axios
- **Domain:** X12 EDI 850, purchase-order processing, data-quality validation

## License

MIT
