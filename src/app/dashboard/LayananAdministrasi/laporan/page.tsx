"use client";

import React, { useEffect, useState, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/app/ui/card";
import { Table } from "@/components/table/table";
import Search from "@/components/search/search";
import toast, { Toaster } from "react-hot-toast";
import Cookies from "js-cookie";
import { LayananAdministrasi } from "@/types/layanan";
import { useRouter } from "next/navigation";

export default function LaporanAdministrasiPage() {
  const [data, setData] = useState<LayananAdministrasi[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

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
        const res = await fetch(`${apiUrl}/layanan/administrasi`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          Cookies.remove("jwt_token");
          router.push("/login");
          throw new Error("Sesi Anda telah berakhir. Silakan login kembali.");
        }

        if (!res.ok) throw new Error("Gagal mengambil data dari server");

        const result: LayananAdministrasi[] = await res.json();

        const filtered = result.filter(
          (item: LayananAdministrasi) =>
            item.status_validasi === "Disetujui" || item.status_validasi === "Ditolak"
        );

        filtered.sort((a, b) => a.id - b.id);
        setData(Array.isArray(filtered) ? filtered : []);
      } catch (err) {
        toast.error("Gagal mengambil data layanan.");
        console.error("Fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [router]);

  // 🔍 Filter data berdasarkan search dan dropdown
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

  const columns = [
    { fieldId: "id", label: "No" },
    { fieldId: "judul_kegiatan", label: "Judul Kegiatan" },
    { fieldId: "nama_pemohon", label: "Nama Pemohon" },
    { fieldId: "instansi_pemohon", label: "Instansi" },
    {
      fieldId: "status_validasi",
      label: "Status",
      render: (row: LayananAdministrasi) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${
            row.status_validasi === "Disetujui"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {row.status_validasi}
        </span>
      ),
    },
    {
      fieldId: "keterangan_validasi",
      label: "Keterangan",
      render: (row: LayananAdministrasi) => row.keterangan_validasi || "-",
    },
  ];

  return (
    <div className="w-full min-h-screen p-4 md:p-6 lg:p-8">
      <Toaster />
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Laporan Layanan Administrasi</CardTitle>
          <CardDescription>
            Daftar hasil validasi pengajuan layanan administrasi.
          </CardDescription>

          {/* 🔍 Search + Dropdown Filter */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pt-4">
            <Search
              placeholder="Cari berdasarkan judul, pemohon, atau instansi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            {/* Dropdown filter status */}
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
