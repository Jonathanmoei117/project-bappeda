"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { LayananInformasiPengaduan } from "@/types/layanan"; // DIUBAH

export default function DetailLayananInformasiPengaduanPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  // DIUBAH: Menggunakan tipe LayananInformasiPengaduan
  const { register, handleSubmit, reset, formState: { errors } } = useForm<LayananInformasiPengaduan>();

  // Fetch data awal berdasarkan ID
  useEffect(() => {
    const fetchData = async () => {
      try {
        // DIUBAH: Endpoint API disesuaikan
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/layanan-informasi-pengaduan/${id}`);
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
  const onSubmit = async (data: LayananInformasiPengaduan) => {
    try {
      // DIUBAH: Endpoint API disesuaikan
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/layanan-informasi-pengaduan/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Gagal memperbarui data");

      toast.success("Data berhasil diperbarui!");
      // DIUBAH: Rute navigasi setelah berhasil
      router.push("/dashboard/LayananInformasiPengaduan");
    } catch (error) {
      console.error(error);
      toast.error("Gagal memperbarui data");
    }
  };

  if (isLoading) return <p className="p-6">Loading...</p>;

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded shadow">
      {/* DIUBAH: Judul halaman */}
      <h1 className="text-2xl font-bold mb-6">Detail Layanan Informasi & Pengaduan #{id}</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* DIUBAH: Semua field formulir disesuaikan */}
        <div>
          <label className="block text-sm font-medium mb-1">Kode Registrasi</label>
          <input
            {...register("kode_registrasi")}
            className="w-full border px-3 py-2 rounded bg-gray-100"
            disabled // Kode registrasi tidak boleh diubah
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Jenis Permintaan</label>
          <select
            {...register("jenis_permintaan", { required: "Jenis wajib diisi" })}
            className="w-full border px-3 py-2 rounded"
          >
            <option value="Permohonan Informasi">Permohonan Informasi</option>
            <option value="Pengaduan Masyarakat">Pengaduan Masyarakat</option>
          </select>
          {errors.jenis_permintaan && <p className="text-red-500 text-sm">{errors.jenis_permintaan.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Nama Pemohon</label>
          <input
            {...register("nama_pemohon", { required: "Nama wajib diisi" })}
            className="w-full border px-3 py-2 rounded"
          />
          {errors.nama_pemohon && <p className="text-red-500 text-sm">{errors.nama_pemohon.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Kontak Pemohon</label>
          <input
            {...register("kontak_pemohon", { required: "Kontak wajib diisi" })}
            className="w-full border px-3 py-2 rounded"
          />
          {errors.kontak_pemohon && <p className="text-red-500 text-sm">{errors.kontak_pemohon.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Detail Isi</label>
          <textarea
            {...register("detail_isi", { required: "Detail isi wajib diisi" })}
            className="w-full border px-3 py-2 rounded"
            rows={4}
          />
          {errors.detail_isi && <p className="text-red-500 text-sm">{errors.detail_isi.message}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Catatan Tindak Lanjut</label>
          <textarea
            {...register("catatan_tindak_lanjut")}
            className="w-full border px-3 py-2 rounded"
            placeholder="Tambahkan catatan tindak lanjut di sini..."
            rows={3}
          />
        </div>

        <div className="flex justify-end gap-3">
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
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}