import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 20000
});

export async function uploadEdiFile(file) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await api.post("/edi/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return res.data;
}

export async function fetchOrders(customer = "") {
  const params = {};
  if (customer) params.customer = customer;
  const res = await api.get("/edi/orders", { params });
  return res.data;
}

export async function fetchOrder(poNumber) {
  const res = await api.get(`/edi/orders/${encodeURIComponent(poNumber)}`);
  return res.data;
}

export async function fetchSummary() {
  const res = await api.get("/edi/summary");
  return res.data;
}
