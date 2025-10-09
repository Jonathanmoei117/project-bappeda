"use client";

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";

// 🔹 Interface untuk cookie user
interface UserCookie {
  id: number;
  id_opd: number;
  nama: string;
  nip: string;
  jabatan: string;
  role: string;
}

// 🔹 Interface untuk JenisPelayanan
interface JenisPelayanan {
  id_opd: number;
  nama_standar: string;
  waktu_pelayanan: string;
  biaya_tarif: string;
  produk_pelayanan: string;
  sarana_prasarana: string;
  jaminan_pelayanan: string;
  jaminan_keselamatan: string;
  evaluasi_kinerja: string;
  jumlah_pelaksana: number;
}

export default function LayananPage() {
  const [formData, setFormData] = useState<JenisPelayanan>({
    id_opd: 0,
    nama_standar: "",
    waktu_pelayanan: "",
    biaya_tarif: "",
    produk_pelayanan: "",
    sarana_prasarana: "",
    jaminan_pelayanan: "",
    jaminan_keselamatan: "",
    evaluasi_kinerja: "",
    jumlah_pelaksana: 0,
  });

  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});

  // Ambil data user dari cookies
  useEffect(() => {
    const token = Cookies.get("jwt_token");
    const userData = Cookies.get("user_info");

    console.log("🟦 Token dari Cookies:", token);
    console.log("🟦 User Info dari Cookies:", userData);

    if (userData) {
      try {
        const parsed: UserCookie = JSON.parse(userData);
        if (parsed.id_opd) {
          setFormData((prev) => ({ ...prev, id_opd: parsed.id_opd }));
        }
      } catch (err) {
        console.error("Gagal parse user_info:", err);
      }
    }
  }, []);

  // Fungsi format angka ke format rupiah
  const formatRupiah = (value: string) => {
    const numericValue = value.replace(/[^\d]/g, "");
    return numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  // Handle input perubahan
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    // Format khusus biaya_tarif
    if (name === "biaya_tarif") {
      const formatted = formatRupiah(value);
      setFormData((prev) => ({ ...prev, [name]: formatted }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: name === "jumlah_pelaksana" ? Number(value) : value,
    }));
  };

  // Validasi form
  const validateForm = () => {
    const requiredFields: (keyof JenisPelayanan)[] = [
      "nama_standar",
      "waktu_pelayanan",
      "biaya_tarif",
      "produk_pelayanan",
      "sarana_prasarana",
      "jaminan_pelayanan",
      "jaminan_keselamatan",
      "evaluasi_kinerja",
    ];

    for (const field of requiredFields) {
      if (!formData[field] || formData[field].toString().trim() === "") {
        toast.error(`Kolom "${field.replace(/_/g, " ")}" wajib diisi!`);
        inputRefs.current[field]?.focus();
        return false;
      }
    }

    if (formData.jumlah_pelaksana <= 0) {
      toast.error("Jumlah pelaksana wajib lebih dari 0!");
      inputRefs.current["jumlah_pelaksana"]?.focus();
      return false;
    }

    return true;
  };

  // Submit form
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const token = Cookies.get("jwt_token");
    if (!token) {
      toast.error("Token tidak ditemukan. Silakan login ulang.");
      return;
    }

    if (!formData.id_opd) {
      toast.error("ID OPD tidak ditemukan. Silakan login ulang.");
      return;
    }

    console.log("📤 Data yang dikirim ke backend:", formData);

    try {
      const res = await axios.post("http://localhost:8080/api/standar-pelayanan", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("✅ Respons server:", res.data);
    } catch (err: any) {
      console.error("🟥 Error saat POST:", err.response?.data || err.message);
      toast.error(
        "Gagal menyimpan data. Server: " +
          (err.response?.data?.error || err.message)
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 p-6 relative">
      {/* ✅ Animasi sukses (centang di tengah layar) */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.5 }}
            className="absolute z-50 flex flex-col items-center justify-center bg-white/90 backdrop-blur-md rounded-full p-8 shadow-2xl"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-green-600 text-6xl font-bold"
            >
              ✅
            </motion.div>
            <p className="mt-3 text-lg font-semibold text-gray-700">
              Data Berhasil Disimpan!
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <Card className="w-full max-w-5xl shadow-xl border border-gray-200 rounded-2xl">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-3xl font-bold text-gray-800">
            📝 Tambah Jenis Pelayanan
          </CardTitle>
          <p className="text-gray-600 text-sm mt-1">
            Semua kolom bertanda <span className="text-red-500">*</span> wajib diisi.
          </p>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            {/* ID OPD Info */}
            <div className="md:col-span-2 bg-gray-50 border rounded-lg p-3 text-sm text-gray-700 mb-2">
              🏢 <strong>ID OPD Aktif:</strong>{" "}
              <span className="text-gray-900">
                {formData.id_opd || "Belum terdeteksi"}
              </span>
            </div>

            {/* Kolom kiri */}
            <div className="space-y-4">
              {[
                { label: "Nama Standar", name: "nama_standar" },
                { label: "Waktu Pelayanan", name: "waktu_pelayanan" },
                { label: "Biaya Tarif", name: "biaya_tarif" },
                { label: "Produk Pelayanan", name: "produk_pelayanan" },
              ].map((item) => (
                <div key={item.name}>
                  <label className="font-semibold text-gray-700">
                    {item.label} <span className="text-red-500">*</span>
                  </label>
                  <input
                    ref={(el) => {
                      inputRefs.current[item.name] = el;
                    }}
                    type="text"
                    name={item.name}
                    value={(formData as any)[item.name]}
                    onChange={handleChange}
                    className="w-full border border-gray-300 p-2 rounded-lg mt-1 focus:ring-2 focus:ring-black focus:border-black"
                  />
                </div>
              ))}

              <div>
                <label className="font-semibold text-gray-700">
                  Jumlah Pelaksana <span className="text-red-500">*</span>
                </label>
                <input
                  ref={(el) => {
                    inputRefs.current["jumlah_pelaksana"] = el;
                  }}
                  type="number"
                  name="jumlah_pelaksana"
                  value={formData.jumlah_pelaksana}
                  onChange={handleChange}
                  className="w-full border border-gray-300 p-2 rounded-lg mt-1 focus:ring-2 focus:ring-black focus:border-black"
                />
              </div>
            </div>

            {/* Kolom kanan */}
            <div className="space-y-4">
              {[
                { label: "Sarana & Prasarana", name: "sarana_prasarana" },
                { label: "Jaminan Pelayanan", name: "jaminan_pelayanan" },
                { label: "Jaminan Keselamatan", name: "jaminan_keselamatan" },
                { label: "Evaluasi Kinerja", name: "evaluasi_kinerja" },
              ].map((item) => (
                <div key={item.name}>
                  <label className="font-semibold text-gray-700">
                    {item.label} <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    ref={(el) => {
                      inputRefs.current[item.name] = el;
                    }}
                    name={item.name}
                    value={(formData as any)[item.name]}
                    onChange={handleChange}
                    className="w-full border border-gray-300 p-2 rounded-lg mt-1 focus:ring-2 focus:ring-black focus:border-black h-20"
                  />
                </div>
              ))}
            </div>

            {/* Tombol Submit */}
            <div className="md:col-span-2 flex justify-end pt-4">
              <Button
                type="submit"
                disabled={isSubmitting}
                className={`px-8 py-2 rounded-lg transition-all duration-200 shadow-md ${
                  isSubmitting
                    ? "bg-gray-400 text-white"
                    : "bg-black text-white hover:bg-gray-800"
                }`}
              >
                {isSubmitting ? "Menyimpan..." : "💾 Simpan Jenis Pelayanan"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
