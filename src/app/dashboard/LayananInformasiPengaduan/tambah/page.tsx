"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { LayananInformasiPengaduan } from "@/types/layanan"; // DIUBAH: Menggunakan tipe yang sesuai

export default function TambahLayananInformasiPengaduanPage() {
  const router = useRouter();
  // DIUBAH: Tipe untuk useForm
  const { register, handleSubmit, formState: { errors } } = useForm<LayananInformasiPengaduan>();

  const onSubmit = async (data: LayananInformasiPengaduan) => {
    try {
      // DIUBAH: Endpoint API disesuaikan
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/layanan-informasi-pengaduan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Gagal menambahkan data");

      toast.success("Data berhasil ditambahkan!");
      // DIUBAH: Rute navigasi setelah berhasil
      router.push("/dashboard/LayananInformasiPengaduan");
    } catch (err) {
      console.error(err);
      toast.error("Terjadi kesalahan saat menambahkan data");
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow rounded">
      {/* DIUBAH: Judul halaman */}
      <h1 className="text-2xl font-bold mb-6">Tambah Layanan Informasi & Pengaduan</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* DIUBAH: Field formulir disesuaikan */}
        <div>
          <label className="block text-sm font-medium">Jenis Permintaan</label>
          <select
            {...register("jenis_permintaan", { required: "Wajib dipilih" })}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">-- Pilih Jenis --</option>
            <option value="Permohonan Informasi">Permohonan Informasi</option>
            <option value="Pengaduan Masyarakat">Pengaduan Masyarakat</option>
          </select>
          {errors.jenis_permintaan && <p className="text-red-500 text-sm">{errors.jenis_permintaan.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium">Nama Pemohon</label>
          <input
            {...register("nama_pemohon", { required: "Nama wajib diisi" })}
            className="w-full border rounded px-3 py-2"
          />
          {errors.nama_pemohon && <p className="text-red-500 text-sm">{errors.nama_pemohon.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium">Kontak Pemohon (No. HP/Email)</label>
          <input
            {...register("kontak_pemohon", { required: "Kontak wajib diisi" })}
            className="w-full border rounded px-3 py-2"
          />
          {errors.kontak_pemohon && <p className="text-red-500 text-sm">{errors.kontak_pemohon.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium">Detail Isi Laporan/Permohonan</label>
          <textarea
            {...register("detail_isi", { required: "Detail isi wajib diisi" })}
            className="w-full border rounded px-3 py-2"
            rows={4}
          />
          {errors.detail_isi && <p className="text-red-500 text-sm">{errors.detail_isi.message}</p>}
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            // DIUBAH: Rute navigasi untuk tombol Batal
            onClick={() => router.push("/dashboard/LayananInformasiPengaduan")}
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