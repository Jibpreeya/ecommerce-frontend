"use client";
import {api} from "@/lib/api";
import Link from "next/link";
import {useEffect, useState} from "react";

export default function AdminPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [tab, setTab] = useState<"products" | "stock">("products");
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);
  const [stockModal, setStockModal] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [qty, setQty] = useState(0);
  const [remark, setRemark] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({id: 0, name: "", sku: "", category: "", price: 0, stock: 0, minStock: 0});

  const load = () => {
    api.getProducts().then(setProducts);
    api.getLowStock().then(setLowStock);
  };

  useEffect(() => {load();}, []);

  const openAdd = () => {
    setForm({id: 0, name: "", sku: "", category: "", price: 0, stock: 0, minStock: 0});
    setEditProduct(null);
    setShowForm(true);
  };

  const openEdit = (p: any) => {
    setForm(p);
    setEditProduct(p);
    setShowForm(true);
  };

  const saveProduct = async () => {
    if (editProduct) {
      await api.updateProduct(form.id, form);
    } else {
      await api.createProduct(form);
    }
    setShowForm(false);
    setMessage("✅ บันทึกสำเร็จ");
    load();
  };

  const deleteProduct = async (id: number) => {
    if (!confirm("ยืนยันลบสินค้านี้?")) return;
    await api.deleteProduct(id);
    setMessage("✅ ลบสำเร็จ");
    load();
  };

  const openStock = async (p: any) => {
    setStockModal(p);
    setQty(0);
    setRemark("");
    const h = await api.getStockHistory(p.id);
    setHistory(h);
  };

  const handleStock = async (type: "in" | "out") => {
    if (qty <= 0) return;
    const data = {productId: stockModal.id, quantity: qty, remark};
    const res = type === "in" ? await api.stockIn(data) : await api.stockOut(data);
    setMessage(res.warning || res.message);
    setQty(0);
    setRemark("");
    load();
    const h = await api.getStockHistory(stockModal.id);
    setHistory(h);
    const updated = await api.getProduct(stockModal.id);
    setStockModal(updated);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">⚙️ Admin Panel</h1>
          <Link href="/" className="text-blue-600 hover:underline text-sm">← กลับหน้าร้าน</Link>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {message && (
          <div className={`p-3 rounded-xl mb-6 text-sm ${message.startsWith("✅") ? "bg-green-50 border border-green-300 text-green-800" : "bg-yellow-50 border border-yellow-300 text-yellow-800"}`}>
            {message}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
            <p className="text-sm text-blue-600">สินค้าทั้งหมด</p>
            <p className="text-4xl font-bold text-blue-700">{products.length}</p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
            <p className="text-sm text-red-600">สต็อกใกล้หมด</p>
            <p className="text-4xl font-bold text-red-700">{lowStock.length}</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-2xl p-5">
            <p className="text-sm text-green-600">สต็อกรวม</p>
            <p className="text-4xl font-bold text-green-700">{products.reduce((s, p) => s + p.stock, 0)}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button onClick={() => setTab("products")}
            className={`px-5 py-2 rounded-full font-medium text-sm ${tab === "products" ? "bg-blue-600 text-white" : "bg-white border text-gray-600 hover:bg-gray-50"}`}>
            📦 จัดการสินค้า
          </button>
          <button onClick={() => setTab("stock")}
            className={`px-5 py-2 rounded-full font-medium text-sm ${tab === "stock" ? "bg-blue-600 text-white" : "bg-white border text-gray-600 hover:bg-gray-50"}`}>
            📊 จัดการสต็อก
          </button>
        </div>

        {/* Tab: Products */}
        {tab === "products" && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">รายการสินค้า</h2>
              <button onClick={openAdd}
                className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 text-sm font-medium">
                + เพิ่มสินค้า
              </button>
            </div>
            <div className="bg-white rounded-2xl shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 text-gray-500 text-sm">
                  <tr>
                    <th className="text-left p-4">ชื่อสินค้า</th>
                    <th className="text-left p-4">SKU</th>
                    <th className="text-left p-4">หมวดหมู่</th>
                    <th className="text-left p-4">ราคา</th>
                    <th className="text-left p-4">สต็อก</th>
                    <th className="text-left p-4">จัดการ</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} className="border-t hover:bg-gray-50">
                      <td className="p-4 font-medium">{p.name}</td>
                      <td className="p-4 text-gray-400 text-sm">{p.sku}</td>
                      <td className="p-4 text-sm">{p.category}</td>
                      <td className="p-4">฿{p.price.toLocaleString()}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${p.stock <= p.minStock ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                          {p.stock} ชิ้น
                        </span>
                      </td>
                      <td className="p-4 flex gap-2">
                        <button onClick={() => openEdit(p)}
                          className="bg-yellow-400 text-white px-3 py-1 rounded-lg text-xs hover:bg-yellow-500">แก้ไข</button>
                        <button onClick={() => deleteProduct(p.id)}
                          className="bg-red-500 text-white px-3 py-1 rounded-lg text-xs hover:bg-red-600">ลบ</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab: Stock */}
        {tab === "stock" && (
          <div>
            <h2 className="font-bold text-lg mb-4">จัดการสต็อก</h2>
            {lowStock.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                <p className="font-bold text-red-700 mb-1">⚠️ สินค้าสต็อกใกล้หมด</p>
                {lowStock.map(p => (
                  <p key={p.id} className="text-red-600 text-sm">• {p.name} เหลือ {p.stock} ชิ้น (ขั้นต่ำ {p.minStock})</p>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {products.map(p => (
                <div key={p.id} className="bg-white rounded-2xl shadow p-5 flex flex-col gap-3">
                  <div>
                    <p className="font-bold">{p.name}</p>
                    <p className="text-gray-400 text-xs">{p.sku}</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-blue-700">{p.stock}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${p.stock <= p.minStock ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}`}>
                      {p.stock <= p.minStock ? "⚠️ ใกล้หมด" : "ปกติ"}
                    </span>
                  </div>
                  <button onClick={() => openStock(p)}
                    className="w-full bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700 text-sm">
                    จัดการสต็อก
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal: Add/Edit Product */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <h2 className="font-bold text-lg mb-4">{editProduct ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่"}</h2>
            <div className="flex flex-col gap-3">
              {[
                {label: "ชื่อสินค้า", key: "name", type: "text"},
                {label: "SKU", key: "sku", type: "text"},
                {label: "หมวดหมู่", key: "category", type: "text"},
                {label: "ราคา", key: "price", type: "number"},
                {label: "สต็อกเริ่มต้น", key: "stock", type: "number"},
                {label: "สต็อกขั้นต่ำ (แจ้งเตือน)", key: "minStock", type: "number"},
              ].map(({label, key, type}) => (
                <div key={key}>
                  <label className="text-sm text-gray-500">{label}</label>
                  <input type={type}
                    className="w-full border rounded-xl p-2 mt-1"
                    value={(form as any)[key]}
                    onChange={e => setForm({...form, [key]: type === "number" ? +e.target.value : e.target.value})}
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)}
                className="flex-1 border py-2 rounded-xl hover:bg-gray-50">ยกเลิก</button>
              <button onClick={saveProduct}
                className="flex-1 bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700">บันทึก</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Stock */}
      {stockModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg">{stockModal.name}</h2>
              <button onClick={() => setStockModal(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <p className="text-gray-500 mb-4">สต็อกปัจจุบัน: <span className="text-2xl font-bold text-blue-700">{stockModal.stock} ชิ้น</span></p>
            <input type="number" placeholder="จำนวน" className="w-full border rounded-xl p-2 mb-3"
              value={qty} onChange={e => setQty(+e.target.value)} />
            <input type="text" placeholder="หมายเหตุ" className="w-full border rounded-xl p-2 mb-4"
              value={remark} onChange={e => setRemark(e.target.value)} />
            <div className="flex gap-3 mb-4">
              <button onClick={() => handleStock("in")}
                className="flex-1 bg-green-600 text-white py-2 rounded-xl hover:bg-green-700">+ รับเข้า</button>
              <button onClick={() => handleStock("out")}
                className="flex-1 bg-red-500 text-white py-2 rounded-xl hover:bg-red-600">− จ่ายออก</button>
            </div>
            <h3 className="font-bold text-sm mb-2 text-gray-600">ประวัติล่าสุด</h3>
            <div className="max-h-40 overflow-y-auto flex flex-col gap-2">
              {history.length === 0 ? <p className="text-gray-400 text-sm">ยังไม่มีประวัติ</p> : history.map(h => (
                <div key={h.id} className="flex justify-between text-sm border-b pb-1">
                  <span className={h.type === "IN" ? "text-green-600" : "text-red-600"}>
                    {h.type === "IN" ? "▲ รับเข้า" : "▼ จ่ายออก"}
                  </span>
                  <span>{h.remark}</span>
                  <span className="font-bold">{h.type === "IN" ? "+" : "-"}{h.quantity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}