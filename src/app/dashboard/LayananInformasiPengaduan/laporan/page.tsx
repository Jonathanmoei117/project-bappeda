"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import toast, { Toaster } from "react-hot-toast";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/app/ui/card";
import { Table } from "@/components/table/table";
import Search from "@/components/search/search";
import { LayananInformasiPengaduan } from "@/types/layanan";

// =======================================================
// STATUS BADGE COMPONENT
// =======================================================
const StatusBadge = ({ status }: { status: string }) => {
  const base = "px-2.5 py-1 text-xs font-semibold rounded-full inline-block";
  let color = "";
  switch (status) {
    case "Disetujui":
      color = "bg-green-100 text-green-800";
      break;
    case "Ditolak":
      color = "bg-red-100 text-red-800";
      break;
    default:
      color = "bg-yellow-100 text-yellow-800";
  }
  return <span className={`${base} ${color}`}>{status}</span>;
};

// =======================================================
// HALAMAN LAPORAN LAYANAN INFORMASI & PENGADUAN
// =======================================================
export default function LaporanLayananInformasiPengaduanPage() {
  const [data, setData] = useState<LayananInformasiPengaduan[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // =======================================================
  // FETCH DATA DARI ENDPOINT /layanan/informasi
  // =======================================================
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const token = Cookies.get("jwt_token");
        if (!token) {
          router.push("/login");
          throw new Error("Token tidak ditemukan. Silakan login kembali.");
        }

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
        const res = await fetch(`${apiUrl}/layanan/informasi`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          Cookies.remove("jwt_token");
          router.push("/login");
          throw new Error("Sesi Anda telah berakhir. Silakan login kembali.");
        }

        if (!res.ok) throw new Error("Gagal mengambil data layanan informasi.");

        const result: LayananInformasiPengaduan[] = await res.json();

        // Ambil hanya data yang sudah divalidasi (Disetujui / Ditolak)
        const filtered = result.filter(
          (item) => item.status_validasi === "Disetujui" || item.status_validasi === "Ditolak"
        );

        filtered.sort((a, b) => a.id - b.id);
        setData(filtered);
      } catch (err) {
        toast.error("Gagal mengambil data laporan layanan.");
        console.error("❌ Fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [router]);

  // =======================================================
  // FILTER DATA BERDASARKAN SEARCH DAN STATUS
  // =======================================================
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchSearch =
        item.judul_kegiatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.nama_pemohon.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.instansi_pemohon.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus =
        statusFilter === "Semua" || item.status_validasi === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [data, searchQuery, statusFilter]);

  // =======================================================
  // KOLOM TABEL
  // =======================================================
  const columns = [
    { fieldId: "id", label: "No" },
    { fieldId: "judul_kegiatan", label: "Judul Kegiatan" },
    { fieldId: "nama_pemohon", label: "Nama Pemohon" },
    { fieldId: "instansi_pemohon", label: "Instansi" },
    {
      fieldId: "created_at",
      label: "Tanggal Pengajuan",
      render: (row: LayananInformasiPengaduan) =>
        new Date(row.created_at).toLocaleDateString("id-ID"),
    },
    {
      fieldId: "status_validasi",
      label: "Status Validasi",
      render: (row: LayananInformasiPengaduan) => <StatusBadge status={row.status_validasi} />,
    },
    {
      fieldId: "keterangan_validasi",
      label: "Keterangan",
      render: (row: LayananInformasiPengaduan) => row.keterangan_validasi || "-",
    },
  ];

  // =======================================================
  // RENDER UTAMA
  // =======================================================
  return (
    <div className="w-full min-h-screen p-4 md:p-6 lg:p-8">
      <Toaster position="top-center" />
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            Laporan Layanan Informasi & Pengaduan
          </CardTitle>
          <CardDescription>
            Daftar hasil validasi pengajuan layanan informasi dan pengaduan.
          </CardDescription>

          {/* 🔍 Search + Dropdown Filter */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pt-4">
            <Search
              placeholder="Cari berdasarkan judul, pemohon, atau instansi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg p-2 text-sm w-full md:w-52 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Semua">Semua Status</option>
              <option value="Disetujui">Disetujui</option>
              <option value="Ditolak">Ditolak</option>
            </select>
          </div>
        </CardHeader>

        <CardContent>
          <Table data={filteredData} columns={columns} isLoading={isLoading} />
        </CardContent>

        <CardFooter className="text-xs text-gray-500">
          Menampilkan {filteredData.length} dari {data.length} total data.
        </CardFooter>
      </Card>
    </div>
  );
}
