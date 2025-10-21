"use client";

import { useEffect, useState } from "react";
import { Table, Columns } from "@/components/table/table"; // Impor Table dan Columns
import { JenisPelayanan } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";
import { AlertCircle, ShieldCheck, Clock, LayoutGrid } from "lucide-react";

const apiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// Definisikan kolom untuk tabel standar pelayanan
const columns: Columns<JenisPelayanan>[] = [
  {
    fieldId: "nama_standar",
    label: "Nama Standar",
  },
  {
    fieldId: "produk_pelayanan",
    label: "Produk",
  },
  {
    fieldId: "waktu_pelayanan",
    label: "Waktu",
  },
  {
    fieldId: "status_validasi",
    label: "Status",
    render: (item) => {
      const status = item.status_validasi;
      if (status === "Disetujui") {
        return (
          <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-full">
            <ShieldCheck className="w-3 h-3 mr-1" />
            Disetujui
          </span>
        );
      }
      if (status === "Ditolak") {
        return (
          <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-red-700 bg-red-100 rounded-full">
            <AlertCircle className="w-3 h-3 mr-1" />
            Ditolak
          </span>
        );
      }
      return (
        <span className="inline-flex items-center px-2 py-1 text-xs font-medium text-yellow-700 bg-yellow-100 rounded-full">
          <Clock className="w-3 h-3 mr-1" />
          Menunggu Validasi
        </span>
      );
    },
  },
];

export default function LayananPage() {
  // Ambil state dari global store
  const { isTableVisible, selectedOpd } = useLayananStore();
  
  const [layananData, setLayananData] = useState<JenisPelayanan[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Efek untuk mengambil data saat tabel diaktifkan dan OPD dipilih
  useEffect(() => {
    async function fetchLayananData() {
      if (!selectedOpd) return; // Jangan lakukan apa-apa jika tidak ada OPD

      setIsLoading(true);
      try {
        const response = await fetch(
          `${apiUrl}/standar-pelayanan/opd/${selectedOpd.id_opd}`,
          {
            credentials: "include",
          }
        );
        if (!response.ok) {
          throw new Error("Gagal mengambil data standar layanan");
        }
        // GORM mungkin mengembalikan `null` jika tidak ada data, bukan array kosong.
        const result = await response.json();
        setLayananData(result.data || []); // Pastikan selalu array
      } catch (error) {
        console.error(error);
        setLayananData([]); // Kosongkan data jika error
      } finally {
        setIsLoading(false);
      }
    }

    if (isTableVisible) {
      fetchLayananData();
    } else {
      setLayananData([]); // Kosongkan data saat tabel disembunyikan
    }
  }, [isTableVisible, selectedOpd]);

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Manajemen Standar Pelayanan</h1>
      <p className="text-gray-600">
        Pilih OPD dan klik tombol "Aktifkan" di pojok kanan atas untuk
        menampilkan dan mengelola standar layanan.
      </p>

      {/* Tampilkan tabel hanya jika isTableVisible bernilai true */}
      {isTableVisible ? (
        <div className="mt-4">
          <h2 className="text-xl font-semibold mb-2">
            Daftar Layanan untuk: {selectedOpd?.nama_opd}
          </h2>
          <Table
            data={layananData}
            columns={columns}
            isLoading={isLoading}
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-64 mt-8 border-2 border-dashed rounded-lg">
          <LayoutGrid className="w-12 h-12 text-gray-400" />
          <p className="mt-4 text-lg text-gray-500">
            Tabel layanan belum diaktifkan.
          </p>
        </div>
      )}
    </div>
  );
}
