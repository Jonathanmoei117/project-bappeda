"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { LayananAdministrasi } from "@/types/layanan";

export default function EditLayananPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<LayananAdministrasi>();

  // Fetch data awal
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/layanan-administrasi/${id}`);
        if (!res.ok) throw new Error("Gagal mengambil data");
        const result = await res.json();
        reset(result); // isi default form dengan data hasil fetch
      } catch (error) {
        console.error(error);
        toast.error("Gagal mengambil data dari server");
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchData();
  }, [id, reset]);

  // Submit update
  const onSubmit = async (data: LayananAdministrasi) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/layanan-administrasi/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Gagal memperbarui data");

      toast.success("Layanan berhasil diperbarui!");
      router.push("/dashboard/LayananAdministrasi"); // balik ke list
    } catch (error) {
      console.error(error);
      toast.error("Gagal memperbarui layanan");
    }
  };

  if (isLoading) return <p className="p-6">Loading...</p>;

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded shadow">
      <h1 className="text-2xl font-bold mb-6">Edit Layanan #{id}</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Jenis Fasilitasi */}
        <div>
          <label className="block text-sm font-medium mb-1">Jenis Fasilitasi</label>
          <select
            {...register("jenis_fasilitasi", { required: "Jenis fasilitasi wajib diisi" })}
            className="w-full border px-3 py-2 rounded"
          >
            <option value="">Pilih Jenis</option>
            <option value="Magang">Magang</option>
            <option value="Izin Penelitian">Izin Penelitian</option>
            <option value="Permohonan Narasumber">Permohonan Narasumber</option>
          </select>
          {errors.jenis_fasilitasi && <p className="text-red-500 text-sm">{errors.jenis_fasilitasi.message}</p>}
        </div>

        {/* Nama Pemohon */}
        <div>
          <label className="block text-sm font-medium mb-1">Nama Pemohon</label>
          <input
            {...register("nama_pemohon", { required: "Nama pemohon wajib diisi" })}
            className="w-full border px-3 py-2 rounded"
          />
          {errors.nama_pemohon && <p className="text-red-500 text-sm">{errors.nama_pemohon.message}</p>}
        </div>

        {/* Nama Instansi */}
        <div>
          <label className="block text-sm font-medium mb-1">Nama Instansi</label>
          <input
            {...register("nama_instansi", { required: "Nama instansi wajib diisi" })}
            className="w-full border px-3 py-2 rounded"
          />
          {errors.nama_instansi && <p className="text-red-500 text-sm">{errors.nama_instansi.message}</p>}
        </div>

        {/* Judul Kegiatan */}
        <div>
          <label className="block text-sm font-medium mb-1">Judul Kegiatan</label>
          <textarea
            {...register("judul_kegiatan", { required: "Judul kegiatan wajib diisi" })}
            className="w-full border px-3 py-2 rounded"
          />
          {errors.judul_kegiatan && <p className="text-red-500 text-sm">{errors.judul_kegiatan.message}</p>}
        </div>

        <div className="flex justify-end gap-3">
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
