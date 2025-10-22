"use client";

import { useEffect, useState } from "react";
import { Table, Columns } from "@/components/table/table";
import { JenisPelayanan } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";
import { AlertCircle, ShieldCheck, Clock, LayoutGrid } from "lucide-react";
// ASUMSI: Import Card dan komponen terkait dari library UI Anda
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/app/ui/card";
import { Skeleton } from "@/app/ui/skeleton"; // ASUMSI: Import Skeleton untuk loading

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

// Komponen Skeleton untuk simulasi loading biru
const LoadingSkeleton = () => (
  <div className="space-y-2 mt-4">
    <Skeleton className="h-4 w-3/4 bg-blue-200" />
    <Skeleton className="h-4 w-full bg-blue-200" />
    <Skeleton className="h-4 w-5/6 bg-blue-200" />
    <Skeleton className="h-4 w-full bg-blue-200" />
    <Skeleton className="h-4 w-2/3 bg-blue-200" />
  </div>
);

export default function LayananPage() {
  const { isTableVisible, selectedOpd } = useLayananStore();
  
  const [layananData, setLayananData] = useState<JenisPelayanan[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true); // State untuk loading 3 detik

  // Efek untuk loading 3 detik di awal
  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 3000); // Setel 3 detik

    return () => clearTimeout(timer); // Cleanup timer
  }, []);

  // Efek untuk mengambil data saat tabel diaktifkan dan OPD dipilih
  useEffect(() => {
    async function fetchLayananData() {
      // Hanya fetch jika isTableVisible true dan selectedOpd ada
      if (!isTableVisible || !selectedOpd) {
        setLayananData([]);
        return;
      }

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
        const result = await response.json();
        setLayananData(result.data || []);
      } catch (error) {
        console.error(error);
        setLayananData([]);
      } finally {
        setIsLoading(false);
      }
    }

    // Jika initialLoading sudah selesai, baru jalankan fetch data
    if (!initialLoading) {
      fetchLayananData();
    }
  }, [isTableVisible, selectedOpd, initialLoading]);

  // Tentukan apakah tabel harus menampilkan loading 3 detik, loading data, atau data sebenarnya
  const isDisplayingLoading = initialLoading || isLoading;

  return (
    <div className="p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Manajemen Standar Pelayanan</CardTitle>
          <CardDescription className="text-gray-600">
            Pilih OPD dan klik tombol "Aktifkan" untuk menampilkan dan mengelola standar layanan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Bagian Daftar Layanan */}
          <h2 className="text-xl font-semibold mb-2">
            Daftar Layanan{selectedOpd ? `: ${selectedOpd.nama_opd}` : ' (Pilih OPD)'}
          </h2>
          
          {/* Tampilkan Loading Skeleton 3 detik atau Table */}
          {initialLoading ? (
            <LoadingSkeleton /> // Tampilkan loading biru 3 detik
          ) : (
            <Table
              data={layananData}
              columns={columns}
              isLoading={isLoading} // Loading saat fetch data
              // Tampilkan pesan kosong jika tidak aktif/belum ada data
              emptyMessage={
                isTableVisible 
                  ? "Tidak ada data standar layanan untuk OPD ini."
                  : "Pilih OPD dan aktifkan tabel untuk melihat data."
              }
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}