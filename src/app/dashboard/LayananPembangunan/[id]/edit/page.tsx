"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { LayananPembangunan } from "@/types/layanan";

export default function EditLayananPembangunanPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(true);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<LayananPembangunan>();

  // 1. Mengambil data awal untuk di-edit
  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/layanan-pembangunan/${id}`);
        if (!res.ok) {
          throw new Error("Gagal mengambil data layanan");
        }
        const data = await res.json();
        reset(data); // Mengisi form dengan data dari server
      } catch (error) {
        toast.error("Tidak dapat memuat data layanan.");
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id, reset]);

  // 2. Mengirim data yang sudah diubah
  const onSubmit = async (data: LayananPembangunan) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/layanan-pembangunan/${id}`, {
        method: "PUT", // Gunakan method PUT untuk update
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Gagal memperbarui data");
      }

      toast.success("Layanan Pembangunan berhasil diperbarui!");
      router.push("/dashboard/LayananPembangunan");
    } catch (err: any) {
      console.error("PROSES UPDATE GAGAL:", err);
      toast.error(`Gagal: ${err.message}`);
    }
  };

  if (isLoading) {
    return <div className="p-6">Memuat data...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow rounded">
      <h1 className="text-2xl font-bold mb-6">Edit Layanan Pembangunan #{id}</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
            onClick={() => router.push("/dashboard/LayananPembangunan")}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}