"use client";

import { useEffect, useState, Suspense } from "react"; // [1] Tambah Import Suspense
import { Table, Columns } from "@/components/table/table";
import { JenisPelayanan } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";
import { FileText, House } from "lucide-react";
import {
  Card,
  CardHeader,
  CardContent,
} from "@/app/ui/card";
import { useRouter, usePathname } from "next/navigation";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/app/ui/breadcrumb";
import Search from "@/components/search/search";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// [2] Ubah komponen utama menjadi komponen konten biasa (Bukan Default Export)
function LayananContent() {
  const { isTableVisible, selectedOpd, selectedYear } = useLayananStore();
  const [layananData, setLayananData] = useState<JenisPelayanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const router = useRouter();
  const pathname = usePathname();
  const idOpd = selectedOpd?.id_opd ?? null;
  const year = selectedYear ?? null;

  // Filter data berdasarkan search query
  const filteredLayananData = layananData.filter(layanan =>
    layanan.nama_standar.toLowerCase().includes(searchQuery.toLowerCase()) ||
    layanan.persyaratan.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredLayananData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredLayananData.length / itemsPerPage);

  // Handler untuk ganti page
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Reset ke page 1 ketika search berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);


  const columns: Columns<JenisPelayanan>[] = [
    {
      fieldId: "no",
      label: "No",
      className: 'w-16',
      cellClassName: 'w-16 whitespace-nowrap',
      render: (_, __, ___, rowIndex) => (
        <span className="font-medium text-lg text-gray-700">
          {(rowIndex ?? 0) + 1 + (currentPage - 1) * itemsPerPage}
        </span>
      ),
    },
    { fieldId: "nama_standar", label: "Nama Standar" },
    { fieldId: "persyaratan", label: "Persyaratan" },
    {
      fieldId: "biaya",
      label: "Biaya",
      render: (item) => {
        const b = item.biaya_tarif?.toString().trim() ?? "";
        if (!b || /^gratis$/i.test(b)) return "";
        const numeric = Number(b.replace(/[^\d.-]/g, ""));
        if (!isNaN(numeric)) {
          return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
          }).format(numeric);
        }
        return b;
      },
    },
    {
      fieldId: "aksi",
      label: "Aksi",
      render: (item) => (
        <div className="flex items-center justify-center">
          <button
            onClick={() =>
              router.push(`/pemda/dashboard/Layanan/detail/${item.id_jenis_pelayanan}`)
            }
            className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border transition-all shadow-sm flex items-center gap-1"
          >
            <FileText className="w-4 h-4" />
            Detail
          </button>
        </div>
      ),
    },
  ];

  useEffect(() => {
    async function fetchLayananData() {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 600));

      // pastikan hanya fetch bila tabel aktif dan OPD + tahun terpilih
      if (!isTableVisible || !idOpd || !year) {
        setLayananData([]);
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${apiUrl}/standar-pelayanan/opd/${idOpd}`,
          { credentials: "include" }
        );
        if (!response.ok) throw new Error("Gagal mengambil data standar layanan");

        const result = await response.json();

        const filtered = (result.data || [])
          .filter((item: JenisPelayanan) => {
            const y = new Date(item.created_at).getFullYear();
            return y === year;
          })
          .filter(
            (item: JenisPelayanan) =>
              !item.status_validasi || item.status_validasi === "Menunggu Validasi"
          )
          // Tambahkan sorting untuk data terbaru di atas
          .sort((a: JenisPelayanan, b: JenisPelayanan) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );

        setLayananData(filtered);
      } catch (error) {
        console.error(error);
        setLayananData([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchLayananData();
  }, [isTableVisible, idOpd, pathname, year]);

  return (
    <div className="p-2">
      {/* BREADCRUMB dengan icon house */}
      <div className="mb-6 -mt-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/pemda/dashboard"
                className="flex items-center gap-2 text-gray-700 hover:text-black transition-colors duration-200"
              >
                <House className="w-6 h-6 text-gray-500 hover:text-black transition-colors duration-200" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Layanan</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* HEADER DI ATAS CARD - seperti di OPDPage */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Manajemen Standar Pelayanan
        </h1>
        <p className="text-gray-600">
          Pilih OPD dan klik tombol Aktifkan untuk menampilkan dan mengelola standar layanan
        </p>
      </div>

      {/* CONTENT */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              {/* SEARCH DI SISI KIRI */}
              <div className="flex-1 max-w-md">
                <Search
                  placeholder="Cari layanan..."
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <Table
              data={currentItems} // Gunakan currentItems untuk pagination
              columns={columns}
              isLoading={isLoading}
              emptyMessage={
                searchQuery
                  ? `Tidak ditemukan layanan dengan kata kunci "${searchQuery}"`
                  : isTableVisible
                    ? "Tidak ada data standar layanan untuk OPD ini."
                    : "Pilih OPD dan aktifkan tabel untuk melihat data."
              }
              // Tambahkan props pagination - SAMA SEPERTI DI OPD PAGE
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              itemsPerPage={itemsPerPage}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// [3] Buat Wrapper sebagai Default Export
// Ini yang akan membungkus konten dengan Suspense
export default function LayananPageWrapper() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Memuat Halaman...</div>}>
      <LayananContent />
    </Suspense>
  );
}