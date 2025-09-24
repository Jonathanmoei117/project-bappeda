"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { LayananPembangunan } from "@/types/layanan"; // DIUBAH

export default function TambahLayananPembangunanPage() {
  const router = useRouter();
  // DIUBAH: Menggunakan tipe LayananPembangunan
  const { register, handleSubmit, formState: { errors } } = useForm<LayananPembangunan>();

  const onSubmit = async (data: LayananPembangunan) => {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/layanan-pembangunan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    // JIKA SERVER MENGEMBALIKAN ERROR (status bukan 2xx)
    if (!res.ok) {
      // 1. Ambil body/pesan error dari backend
      const errorData = await res.json();

      // 2. INILAH "PRINTF" ANDA DI FRONTEND
      // Ini akan mencetak detail error dari server ke konsol browser
      console.error("❌ GAGAL DARI SERVER:", errorData);

      // 3. Buat pesan error yang lebih spesifik untuk ditampilkan
      throw new Error(errorData.error || "Gagal menambahkan data dari server");
    }

    // Jika berhasil
    toast.success("Layanan Pembangunan berhasil ditambahkan!");
    router.push("/dashboard/LayananPembangunan");

  } catch (err: any) {
    // 4. Tangkap dan cetak error akhir di konsol
    console.error("➡️ PROSES SUBMIT GAGAL:", err);

    // 5. Tampilkan pesan error yang lebih jelas di notifikasi toast
    toast.error(`Gagal: ${err.message}`);
  }
};


  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow rounded">
      {/* DIUBAH: Judul halaman */}
      <h1 className="text-2xl font-bold mb-6">Tambah Layanan Pembangunan</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* DIUBAH: Semua field formulir disesuaikan */}
        <div>
          <label className="block text-sm font-medium">Jenis Layanan</label>
          <input
            {...register("jenis_layanan", { required: "Jenis layanan wajib diisi" })}
            className="w-full border rounded px-3 py-2"
            placeholder="Contoh: Pembangunan Jalan, Renovasi Gedung, dll."
          />
          {errors.jenis_layanan && <p className="text-red-500 text-sm">{errors.jenis_layanan.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium">Judul Kegiatan</label>
          <input
            {...register("judul_kegiatan", { required: "Judul kegiatan wajib diisi" })}
            className="w-full border rounded px-3 py-2"
          />
          {errors.judul_kegiatan && <p className="text-red-500 text-sm">{errors.judul_kegiatan.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium">Tanggal Kegiatan</label>
          <input
            type="date"
            {...register("tanggal_kegiatan", { required: "Tanggal wajib diisi" })}
            className="w-full border rounded px-3 py-2"
          />
          {errors.tanggal_kegiatan && <p className="text-red-500 text-sm">{errors.tanggal_kegiatan.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium">Lokasi</label>
          <input
            {...register("lokasi", { required: "Lokasi wajib diisi" })}
            className="w-full border rounded px-3 py-2"
          />
          {errors.lokasi && <p className="text-red-500 text-sm">{errors.lokasi.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium">Status Kegiatan</label>
          <select
            {...register("status", { required: "Status wajib dipilih" })}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">-- Pilih Status --</option>
            <option value="Direncanakan">Direncanakan</option>
            <option value="Sedang Berjalan">Sedang Berjalan</option>
            <option value="Selesai">Selesai</option>
            <option value="Ditunda">Ditunda</option>
          </select>
          {errors.status && <p className="text-red-500 text-sm">{errors.status.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium">Deskripsi Singkat</label>
          <textarea
            {...register("deskripsi")}
            className="w-full border rounded px-3 py-2"
            rows={3}
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            // DIUBAH: Rute navigasi untuk tombol Batal
            onClick={() => router.push("/dashboard/LayananPembangunan")}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}