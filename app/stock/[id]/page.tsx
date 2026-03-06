"use client";
import {api} from "@/lib/api";
import {useParams, useRouter} from "next/navigation";
import {useEffect, useState} from "react";

export default function StockPage() {
  const {id} = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [qty, setQty] = useState(0);
  const [remark, setRemark] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.getProduct(+id).then(setProduct);
    api.getStockHistory(+id).then(setHistory);
  }, [id]);

  const handleStock = async (type: "in" | "out") => {
    const data = {productId: +id, quantity: qty, remark};
    const res = type === "in" ? await api.stockIn(data) : await api.stockOut(data);
    setMessage(res.warning || res.message);
    api.getProduct(+id).then(setProduct);
    api.getStockHistory(+id).then(setHistory);
    setQty(0);
    setRemark("");
  };

  if (!product) return <p className="p-8">Loading...</p>;

  return (
    <main className="p-8 max-w-2xl mx-auto">
      <button onClick={() => router.push("/")} className="text-blue-600 mb-4">← กลับ</button>
      <h1 className="text-2xl font-bold mb-2">{product.name}</h1>
      <p className="text-gray-500 mb-6">สต็อกปัจจุบัน: <span className="text-2xl font-bold text-blue-700">{product.stock} ชิ้น</span></p>

      {message && <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 p-3 rounded-lg mb-4">{message}</div>}

      <div className="bg-white p-6 rounded-xl shadow mb-6">
        <h2 className="font-bold mb-4">รับ/จ่ายสต็อก</h2>
        <input type="number" placeholder="จำนวน" className="w-full border rounded-lg p-2 mb-3"
          value={qty} onChange={e => setQty(+e.target.value)} />
        <input type="text" placeholder="หมายเหตุ" className="w-full border rounded-lg p-2 mb-4"
          value={remark} onChange={e => setRemark(e.target.value)} />
        <div className="flex gap-3">
          <button onClick={() => handleStock("in")} className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700">
            + รับเข้า
          </button>
          <button onClick={() => handleStock("out")} className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700">
            - จ่ายออก
          </button>
        </div>
      </div>

      <h2 className="font-bold mb-3">ประวัติการเคลื่อนไหว</h2>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        {history.length === 0 ? <p className="p-4 text-gray-500">ยังไม่มีประวัติ</p> : history.map((h: any) => (
          <div key={h.id} className="flex justify-between items-center p-4 border-t first:border-0">
            <div>
              <span className={`px-2 py-1 rounded text-sm font-medium ${h.type === "IN" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                {h.type === "IN" ? "รับเข้า" : "จ่ายออก"}
              </span>
              <span className="ml-3 text-gray-500 text-sm">{h.remark}</span>
            </div>
            <span className="font-bold">{h.type === "IN" ? "+" : "-"}{h.quantity}</span>
          </div>
        ))}
      </div>
    </main>
  );
}