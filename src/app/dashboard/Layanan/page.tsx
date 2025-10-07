"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { JenisPelayanan } from "@/types/layanan";

interface UserCookie {
  id: number;
  id_opd: number;
  nama: string;
  nip: string;
  jabatan: string;
  role: string;
}

export default function LayananPage() {
  // 🟩 State untuk form
  const [formData, setFormData] = useState<Omit<JenisPelayanan, "id_jenis_pelayanan" | "created_at" | "opd">>({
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

  useEffect(() => {
    const token = Cookies.get("jwt_token");
    const userData = Cookies.get("user_info");

    console.log("🟦 Token dari Cookies:", token);
    console.log("🟦 User Info dari Cookies:", userData);

    if (userData) {
      try {
        const parsed: UserCookie = JSON.parse(userData);
        console.log("🟦 Parsed user:", parsed);

        if (parsed.id_opd) {
          console.log("🟩 ID OPD ditemukan di user_info:", parsed.id_opd);
          setFormData((prev) => ({ ...prev, id_opd: parsed.id_opd }));
        }
      } catch (err) {
        console.error("🟥 Gagal parse user_info:", err);
      }
    }
  }, []);

  // 🟩 Handle perubahan input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    // jika jumlah_pelaksana, pastikan dikonversi ke number
    setFormData((prev) => ({
      ...prev,
      [name]: name === "jumlah_pelaksana" ? Number(value) : value,
    }));
  };

  // 🟩 Handle submit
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
      toast.success("Berhasil menyimpan data!");
    } catch (err: any) {
      console.error("🟥 Error saat POST:", err.response?.data || err.message);
      toast.error(
        "Gagal menyimpan data. Server: " +
          (err.response?.data?.error || err.message)
      );
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6">Tambah Jenis Pelayanan</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-gray-600">
          🏢 ID OPD aktif: <strong>{formData.id_opd || "Belum terdeteksi"}</strong>
        </p>

        <div>
          <label>Nama Standar</label>
          <input
            type="text"
            name="nama_standar"
            value={formData.nama_standar}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <label>Waktu Pelayanan</label>
          <input
            type="text"
            name="waktu_pelayanan"
            value={formData.waktu_pelayanan}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <label>Biaya Tarif</label>
          <input
            type="text"
            name="biaya_tarif"
            value={formData.biaya_tarif}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <label>Produk Pelayanan</label>
          <input
            type="text"
            name="produk_pelayanan"
            value={formData.produk_pelayanan}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <label>Sarana & Prasarana</label>
          <textarea
            name="sarana_prasarana"
            value={formData.sarana_prasarana}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          ></textarea>
        </div>

        <div>
          <label>Jaminan Pelayanan</label>
          <textarea
            name="jaminan_pelayanan"
            value={formData.jaminan_pelayanan}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          ></textarea>
        </div>

        <div>
          <label>Jaminan Keselamatan</label>
          <textarea
            name="jaminan_keselamatan"
            value={formData.jaminan_keselamatan}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          ></textarea>
        </div>

        <div>
          <label>Evaluasi Kinerja</label>
          <textarea
            name="evaluasi_kinerja"
            value={formData.evaluasi_kinerja}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          ></textarea>
        </div>

        <div>
          <label>Jumlah Pelaksana</label>
          <input
            type="number"
            name="jumlah_pelaksana"
            value={formData.jumlah_pelaksana}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>

        <button
          type="submit"
          className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800"
        >
          Simpan Jenis Pelayanan
        </button>
      </form>
    </div>
  );
}
