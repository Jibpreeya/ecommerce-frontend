"use client";
import {api} from "@/lib/api";
import {useRouter} from "next/navigation";
import {useState} from "react";

export default function NewProduct() {
  const router = useRouter();
  const [form, setForm] = useState({name: "", sku: "", category: "", price: 0, stock: 0, minStock: 0});

  const handleSubmit = async () => {
    await api.createProduct(form);
    router.push("/");
  };

  return (
    <main className="p-8 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">เพิ่มสินค้าใหม่</h1>
      <div className="flex flex-col gap-4 bg-white p-6 rounded-xl shadow">
        {[
          {label: "ชื่อสินค้า", key: "name", type: "text"},
          {label: "SKU", key: "sku", type: "text"},
          {label: "หมวดหมู่", key: "category", type: "text"},
          {label: "ราคา", key: "price", type: "number"},
          {label: "สต็อกเริ่มต้น", key: "stock", type: "number"},
          {label: "สต็อกขั้นต่ำ (แจ้งเตือน)", key: "minStock", type: "number"},
        ].map(({label, key, type}) => (
          <div key={key}>
            <label className="text-sm text-gray-600">{label}</label>
            <input
              type={type}
              className="w-full border rounded-lg p-2 mt-1"
              value={(form as any)[key]}
              onChange={e => setForm({...form, [key]: type === "number" ? +e.target.value : e.target.value})}
            />
          </div>
        ))}
        <button onClick={handleSubmit} className="bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
          บันทึก
        </button>
      </div>
    </main>
  );
}