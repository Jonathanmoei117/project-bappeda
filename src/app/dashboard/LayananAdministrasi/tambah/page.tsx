"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { LayananAdministrasi } from "@/types/layanan";

export default function TambahLayananPage() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm<LayananAdministrasi>();

  const onSubmit = async (data: LayananAdministrasi) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/layanan-administrasi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Gagal menambahkan layanan");

      toast.success("Layanan berhasil ditambahkan!");
      router.push("/dashboard/LayananAdministrasi");
    } catch (err) {
      console.error(err);
      toast.error("Terjadi kesalahan saat menambahkan data");
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow rounded">
      <h1 className="text-2xl font-bold mb-6">Tambah Layanan Administrasi</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Jenis Fasilitasi</label>
          <select
            {...register("jenis_fasilitasi", { required: "Wajib dipilih" })}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">-- Pilih --</option>
            <option value="Magang">Magang</option>
            <option value="Izin Penelitian">Izin Penelitian</option>
            <option value="Permohonan Narasumber">Permohonan Narasumber</option>
          </select>
          {errors.jenis_fasilitasi && <p className="text-red-500 text-sm">{errors.jenis_fasilitasi.message}</p>}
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
          <label className="block text-sm font-medium">Nama Instansi</label>
          <input
            {...register("nama_instansi", { required: "Instansi wajib diisi" })}
            className="w-full border rounded px-3 py-2"
          />
          {errors.nama_instansi && <p className="text-red-500 text-sm">{errors.nama_instansi.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium">Judul Kegiatan</label>
          <textarea
            {...register("judul_kegiatan", { required: "Judul kegiatan wajib diisi" })}
            className="w-full border rounded px-3 py-2"
          />
          {errors.judul_kegiatan && <p className="text-red-500 text-sm">{errors.judul_kegiatan.message}</p>}
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => router.push("/dashboard/LayananAdministrasi")}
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
