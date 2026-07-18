/**
 * utils.js
 * --------
 * Small helper functions used across the backend.
 */

/** Safely trims strings (handles null/undefined). */
function safeTrim(v) {
  return (v ?? "").toString().trim();
}

/** Convert a string to number safely. Returns 0 if empty/invalid. */
function toNumber(v) {
  const n = Number(safeTrim(v));
  return Number.isFinite(n) ? n : 0;
}

/** Convert YYYYMMDD -> YYYY-MM-DD. Returns "" if invalid/missing. */
function parseYYYYMMDD(yyyymmdd) {
  const s = safeTrim(yyyymmdd);
  if (!/^\d{8}$/.test(s)) return "";
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
}

/** Round money to 2 decimals. */
function roundMoney(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

module.exports = { safeTrim, toNumber, parseYYYYMMDD, roundMoney };
