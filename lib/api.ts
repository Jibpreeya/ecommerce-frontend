const API_URL = "http://localhost:5038/api";

export const api = {
  // Products
  getProducts: () => fetch(`${API_URL}/products`).then(r => r.json()),
  getProduct: (id: number) => fetch(`${API_URL}/products/${id}`).then(r => r.json()),
  createProduct: (data: any) => fetch(`${API_URL}/products`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
  }).then(r => r.json()),
  updateProduct: (id: number, data: any) => fetch(`${API_URL}/products/${id}`, {
    method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
  }),
  deleteProduct: (id: number) => fetch(`${API_URL}/products/${id}`, { method: "DELETE" }),

  // Stock
  stockIn: (data: any) => fetch(`${API_URL}/stock/in`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
  }).then(r => r.json()),
  stockOut: (data: any) => fetch(`${API_URL}/stock/out`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
  }).then(r => r.json()),
  getStockHistory: (productId: number) => fetch(`${API_URL}/stock/history/${productId}`).then(r => r.json()),
  getLowStock: () => fetch(`${API_URL}/stock/low`).then(r => r.json()),
};