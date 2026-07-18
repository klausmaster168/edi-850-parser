/**
 * parser.js
 * ---------
 * EDI 850 Purchase Order parser.
 *
 * Rules implemented exactly:
 * - Segments separated by "~"
 * - Fields separated by "*"
 * - ISA field 6 = sender, field 8 = receiver
 * - ST*850 starts a PO
 * - BEG field 3 = PO number, field 5 = date (YYYYMMDD)
 * - DTM*002 field 2 = requested delivery date
 * - N1*ST ship-to name & code
 * - PO1: field 1=line#, 2=qty, 3=UOM, 4=unit price, 7=buyer part#, 9=vendor part#
 * - PID*F field 5 = description (follows its PO1)
 * - CTT field 1 = line count
 * - SE ends the PO
 */

const { safeTrim, toNumber, parseYYYYMMDD, roundMoney } = require("./utils");

function parseEdi850(rawText) {
  const text = safeTrim(rawText);

  const segments = text
    .split("~")
    .map((s) => s.trim())
    .filter(Boolean);

  let sender = "";
  let receiver = "";

  const parsedOrders = [];
  let currentOrder = null;
  let lastLineItem = null;

  for (const seg of segments) {
    const elements = seg.split("*").map((e) => e.trim());
    const tag = elements[0];

    if (tag === "ISA") {
      sender = safeTrim(elements[6]);
      receiver = safeTrim(elements[8]);
      continue;
    }

    if (tag === "ST" && elements[1] === "850") {
      if (currentOrder) finalizeAndPush();
      currentOrder = {
        sender,
        receiver,
        poNumber: "",
        poDate: "",
        requestedDeliveryDate: "",
        shipTo: { name: "", code: "" },
        lineItems: [],
        cttLineCount: null,
        validations: [],
        totalValue: 0
      };
      lastLineItem = null;
      continue;
    }

    if (!currentOrder) continue;

    if (tag === "BEG") {
      currentOrder.poNumber = safeTrim(elements[3]);
      currentOrder.poDate = parseYYYYMMDD(elements[5]);
      continue;
    }

    if (tag === "DTM" && elements[1] === "002") {
      currentOrder.requestedDeliveryDate = parseYYYYMMDD(elements[2]);
      continue;
    }

    if (tag === "N1" && elements[1] === "ST") {
      currentOrder.shipTo.name = safeTrim(elements[2]);
      currentOrder.shipTo.code = safeTrim(elements[4]);
      continue;
    }

    if (tag === "PO1") {
      const item = {
        lineNumber: safeTrim(elements[1]),
        qty: toNumber(elements[2]),
        uom: safeTrim(elements[3]),
        unitPrice: toNumber(elements[4]),
        buyerPart: safeTrim(elements[7]),
        vendorPart: safeTrim(elements[9]),
        description: "",
        lineTotal: 0
      };
      item.lineTotal = roundMoney(item.qty * item.unitPrice);

      currentOrder.lineItems.push(item);
      lastLineItem = item;
      continue;
    }

    if (tag === "PID" && elements[1] === "F") {
      if (lastLineItem) lastLineItem.description = safeTrim(elements[5]);
      continue;
    }

    if (tag === "CTT") {
      currentOrder.cttLineCount = toNumber(elements[1]);
      continue;
    }

    if (tag === "SE") {
      finalizeAndPush();
      continue;
    }
  }

  if (currentOrder) finalizeAndPush();

  return parsedOrders;

  function finalizeAndPush() {
    if (!currentOrder) return;

    // totals
    let total = 0;
    for (const li of currentOrder.lineItems) total += li.lineTotal;
    currentOrder.totalValue = roundMoney(total);

    // validations
    const validations = [];

    if (!currentOrder.poDate) {
      validations.push({ type: "Missing Date", message: "BEG PO date is missing or invalid." });
    }
    if (!currentOrder.requestedDeliveryDate) {
      validations.push({ type: "Missing Date", message: "DTM*002 requested delivery date is missing or invalid." });
    }

    for (const li of currentOrder.lineItems) {
      if (li.qty === 0) {
        validations.push({ type: "Zero Qty", message: `Line ${li.lineNumber}: quantity is 0 (check PO1 field 2).` });
      }
    }

    if (currentOrder.cttLineCount != null) {
      const actual = currentOrder.lineItems.length;
      const expected = currentOrder.cttLineCount;
      if (actual !== expected) {
        validations.push({ type: "CTT Mismatch", message: `CTT line count says ${expected}, but parsed ${actual} PO1 lines.` });
      }
    } else {
      validations.push({ type: "CTT Missing", message: "CTT segment not found (cannot verify line count)." });
    }

    currentOrder.validations = validations;

    parsedOrders.push(currentOrder);
    currentOrder = null;
    lastLineItem = null;
  }
}

module.exports = { parseEdi850 };
