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

export default function CartPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getProducts().then(setProducts);
  }, []);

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
      return [...prev, {...product, quantity: 1}];
    });
    setMessage("");
  };

  const updateQty = (id: number, qty: number) => {
    if (qty <= 0) {
      setCart(prev => prev.filter(i => i.id !== id));
      return;
    }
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
      setMessage("✅ สั่งซื้อสำเร็จ! ตัดสต็อกเรียบร้อยแล้ว");
      setCart([]);
    } catch {
      setMessage("❌ เกิดข้อผิดพลาด กรุณาลองใหม่");
    }
    setLoading(false);
  };

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <main className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">🛒 ตะกร้าสินค้า</h1>
        <Link href="/" className="text-blue-600 hover:underline">← กลับหน้าหลัก</Link>
      </div>

      {message && (
        <div className={`p-4 rounded-xl mb-6 ${message.startsWith("✅") ? "bg-green-50 border border-green-300 text-green-800" : "bg-yellow-50 border border-yellow-300 text-yellow-800"}`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-3 gap-8">
        {/* รายการสินค้า */}
        <div className="col-span-2">
          <h2 className="font-bold text-lg mb-4">รายการสินค้า</h2>
          <div className="grid grid-cols-2 gap-4">
            {products.map((p: any) => (
              <div key={p.id} className="bg-white rounded-xl shadow p-4 flex flex-col gap-2">
                <div>
                  <p className="font-bold">{p.name}</p>
                  <p className="text-gray-400 text-sm">{p.sku}</p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-blue-700 font-bold">฿{p.price.toLocaleString()}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${p.stock === 0 ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}`}>
                    เหลือ {p.stock} ชิ้น
                  </span>
                </div>
                <button
                  onClick={() => addToCart(p)}
                  disabled={p.stock === 0}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
                >
                  {p.stock === 0 ? "สินค้าหมด" : "+ ใส่ตะกร้า"}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* ตะกร้า */}
        <div>
          <h2 className="font-bold text-lg mb-4">ตะกร้า ({cart.length} รายการ)</h2>
          <div className="bg-white rounded-xl shadow p-4 flex flex-col gap-4">
            {cart.length === 0 ? (
              <p className="text-gray-400 text-center py-8">ยังไม่มีสินค้าในตะกร้า</p>
            ) : (
              <>
                {cart.map(item => (
                  <div key={item.id} className="border-b pb-3 last:border-0">
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-blue-600 text-sm">฿{item.price.toLocaleString()}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => updateQty(item.id, item.quantity - 1)}
                        className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 font-bold">−</button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <button onClick={() => updateQty(item.id, item.quantity + 1)}
                        className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 font-bold">+</button>
                      <span className="ml-auto text-sm font-bold">฿{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  </div>
                ))}

                <div className="border-t pt-3">
                  <div className="flex justify-between font-bold text-lg mb-4">
                    <span>รวมทั้งหมด</span>
                    <span className="text-blue-700">฿{total.toLocaleString()}</span>
                  </div>
                  <button
                    onClick={checkout}
                    disabled={loading}
                    className="w-full bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 font-bold disabled:bg-gray-300"
                  >
                    {loading ? "กำลังดำเนินการ..." : "✅ ยืนยันการสั่งซื้อ"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}