"use client";
import {api} from "@/lib/api";
import Link from "next/link";
import {useEffect, useState} from "react";

interface CartItem {
  id: number;
  name: string;
  sku: string;
  price: number;
  stock: number;
  quantity: number;
}

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  useEffect(() => {
    api.getProducts().then(setProducts);
  }, []);

  const categories = [...new Set(products.map((p: any) => p.category))] as string[];

  const filtered = products.filter((p: any) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === "" || p.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          setMessage(`⚠️ สต็อกไม่พอ เหลือแค่ ${product.stock} ชิ้น`);
          return prev;
        }
        return prev.map(i => i.id === product.id ? {...i, quantity: i.quantity + 1} : i);
      }
      if (product.stock === 0) {
        setMessage("⚠️ สินค้าหมด");
        return prev;
      }
      setMessage("");
      return [...prev, {...product, quantity: 1}];
    });
  };

  const updateQty = (id: number, qty: number) => {
    if (qty <= 0) {setCart(prev => prev.filter(i => i.id !== id)); return;}
    const product = products.find(p => p.id === id);
    if (product && qty > product.stock) {
      setMessage(`⚠️ สต็อกไม่พอ เหลือแค่ ${product.stock} ชิ้น`);
      return;
    }
    setCart(prev => prev.map(i => i.id === id ? {...i, quantity: qty} : i));
    setMessage("");
  };

  const checkout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      for (const item of cart) {
        await api.stockOut({productId: item.id, quantity: item.quantity, remark: "ขายสินค้า"});
      }
      setMessage("✅ สั่งซื้อสำเร็จ!");
      setCart([]);
      api.getProducts().then(setProducts);
    } catch {
      setMessage("❌ เกิดข้อผิดพลาด กรุณาลองใหม่");
    }
    setLoading(false);
  };

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalQty = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-700">🛍️ MyShop</h1>
          <div className="flex gap-4 items-center">
            <Link href="/admin" className="text-gray-500 hover:text-gray-700 text-sm">
              ⚙️ Admin
            </Link>
            <button
              onClick={() => document.getElementById("cart-panel")?.scrollIntoView({behavior: "smooth"})}
              className="relative bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700 flex items-center gap-2"
            >
              🛒 ตะกร้า
              {totalQty > 0 && (
                <span className="bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {totalQty}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8 flex gap-8">
        {/* ฝั่งซ้าย: สินค้า */}
        <div className="flex-1">
          {/* Search + Filter */}
          <div className="flex gap-3 mb-6">
            <input
              type="text"
              placeholder="🔍 ค้นหาสินค้า..."
              className="flex-1 border rounded-xl p-3 shadow-sm bg-white"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <select
              className="border rounded-xl p-3 shadow-sm bg-white min-w-44"
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
            >
              <option value="">📂 ทุกหมวดหมู่</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {message && (
            <div className={`p-3 rounded-xl mb-4 text-sm ${message.startsWith("✅") ? "bg-green-50 border border-green-300 text-green-800" : "bg-yellow-50 border border-yellow-300 text-yellow-800"}`}>
              {message}
            </div>
          )}

          {/* Grid สินค้า */}
          {filtered.length === 0 ? (
            <p className="text-center text-gray-400 py-20">ไม่พบสินค้า</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {filtered.map((p: any) => {
                const inCart = cart.find(i => i.id === p.id);
                return (
                  <div key={p.id} className="bg-white rounded-2xl shadow hover:shadow-md transition p-5 flex flex-col gap-3">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl h-36 flex items-center justify-center text-5xl">
                      📦
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">{p.name}</p>
                      <p className="text-gray-400 text-xs">{p.category} · {p.sku}</p>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className="text-blue-700 font-bold text-lg">฿{p.price.toLocaleString()}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${p.stock === 0 ? "bg-red-100 text-red-600" : p.stock <= p.minStock ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-600"}`}>
                        {p.stock === 0 ? "หมด" : `เหลือ ${p.stock}`}
                      </span>
                    </div>
                    {inCart ? (
                      <div className="flex items-center justify-between bg-blue-50 rounded-xl px-3 py-2">
                        <button onClick={() => updateQty(p.id, inCart.quantity - 1)}
                          className="w-7 h-7 rounded-full bg-white shadow font-bold hover:bg-gray-100">−</button>
                        <span className="font-bold">{inCart.quantity}</span>
                        <button onClick={() => updateQty(p.id, inCart.quantity + 1)}
                          className="w-7 h-7 rounded-full bg-white shadow font-bold hover:bg-gray-100">+</button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart(p)}
                        disabled={p.stock === 0}
                        className="w-full bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-sm font-medium"
                      >
                        {p.stock === 0 ? "สินค้าหมด" : "+ ใส่ตะกร้า"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ฝั่งขวา: Cart */}
        <div id="cart-panel" className="w-80 shrink-0">
          <div className="bg-white rounded-2xl shadow p-5 sticky top-24">
            <h2 className="font-bold text-lg mb-4">🛒 ตะกร้าสินค้า</h2>
            {cart.length === 0 ? (
              <p className="text-gray-400 text-center py-10 text-sm">ยังไม่มีสินค้าในตะกร้า</p>
            ) : (
              <>
                <div className="flex flex-col gap-3 max-h-96 overflow-y-auto mb-4">
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between items-center border-b pb-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.name}</p>
                        <p className="text-xs text-gray-400">฿{item.price.toLocaleString()} x {item.quantity}</p>
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        <button onClick={() => updateQty(item.id, item.quantity - 1)}
                          className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 text-sm font-bold">−</button>
                        <span className="w-6 text-center text-sm">{item.quantity}</span>
                        <button onClick={() => updateQty(item.id, item.quantity + 1)}
                          className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 text-sm font-bold">+</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between font-bold text-lg mb-4">
                    <span>รวม</span>
                    <span className="text-blue-700">฿{total.toLocaleString()}</span>
                  </div>
                  <button
                    onClick={checkout}
                    disabled={loading}
                    className="w-full bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 font-bold disabled:bg-gray-300"
                  >
                    {loading ? "กำลังดำเนินการ..." : "✅ สั่งซื้อเลย"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}