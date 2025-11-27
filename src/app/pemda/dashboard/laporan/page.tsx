"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Table, Columns } from "@/components/table/table";
import { JenisPelayanan } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";
import {
  Card,
  CardHeader,
  CardContent,
} from "@/app/ui/card";
import { FileText, CheckCircle, XCircle, Clock, House, ChevronDown, Download, Search } from "lucide-react";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";

import { Input } from "@/app/ui/input"; 
import { Button } from "@/app/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/ui/dropdown-menu";
import jsPDF from "jspdf";
import "jspdf-autotable";
import toast from "react-hot-toast";

// === [PERBAIKAN 1] ===
// Tambahkan eslint-disable agar error 'any' tidak membatalkan build
interface jsPDFWithAutoTable extends jsPDF {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  autoTable: (options: any) => jsPDF;
}

// === [PERBAIKAN 2] ===
// Tambahkan force-dynamic agar build tidak error karena useSearchParams
export const dynamic = "force-dynamic";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

type FilterStatus = "all" | "Menunggu Validasi" | "Ditolak" | "Disetujui";

const getFilterLabel = (filterKey: FilterStatus): string => {
  switch (filterKey) {
    case "Menunggu Validasi": return "Menunggu Validasi";
    case "Ditolak": return "Ditolak";
    case "Disetujui": return "Disetujui";
    default: return "Semua Status";
  }
};

const getStatusColor = (filterKey: FilterStatus): string => {
  switch (filterKey) {
    case "Menunggu Validasi": return "text-yellow-600";
    case "Ditolak": return "text-red-600";
    case "Disetujui": return "text-green-600";
    default: return "text-gray-600";
  }
};

export default function LaporanPage() {
  const [layananData, setLayananData] = useState<JenisPelayanan[]>([]);
  const [filteredData, setFilteredData] = useState<JenisPelayanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const { isTableVisible, selectedOpd, selectedYear } = useLayananStore();
  const router = useRouter();
  const pathname = usePathname();
  const idOpd = selectedOpd?.id_opd ?? null;
  const year = selectedYear ?? null;

  // --- FILTER DATA ---
  useEffect(() => {
    let result = layananData;

    if (searchQuery) {
      result = result.filter(item =>
        item.nama_standar.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.persyaratan.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (activeFilter !== "all") {
      result = result.filter(item => item.status_validasi === activeFilter);
    }

    setFilteredData(result);
  }, [layananData, searchQuery, activeFilter]);

  // --- FETCH DATA ---
  useEffect(() => {
    async function fetchLayananData() {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 600));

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
        if (!response.ok) throw new Error("Gagal mengambil data");

        const result = await response.json();

        const filteredByYear = (result.data || [])
          .filter((item: JenisPelayanan) => {
            const itemYear = new Date(item.created_at).getFullYear();
            return itemYear === year;
          })
          .sort((a: JenisPelayanan, b: JenisPelayanan) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );

        setLayananData(filteredByYear);
      } catch (error) {
        console.error(error);
        setLayananData([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchLayananData();
  }, [isTableVisible, idOpd, year, pathname]);

  // --- PAGINATION ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page: number) => setCurrentPage(page);

  useEffect(() => { setCurrentPage(1); }, [searchQuery, activeFilter]);

  // --- FUNGSI DOWNLOAD PDF ---
  const handleDownloadPDF = (item: JenisPelayanan) => {
    if (item.status_validasi !== "Disetujui") {
        toast.error("Laporan belum disetujui oleh Pemda.");
        return;
    }

    const doc = new jsPDF() as jsPDFWithAutoTable;

    doc.setFontSize(16);
    doc.text("Laporan Standar Pelayanan", 14, 20);
    doc.setFontSize(12);
    doc.text(`Nama Standar: ${item.nama_standar}`, 14, 30);
    doc.text(`OPD: ${selectedOpd?.nama_opd || "-"}`, 14, 38);
    doc.text(`Tahun: ${selectedYear}`, 14, 46);
    doc.text(`Status: ${item.status_validasi}`, 14, 54);

    doc.autoTable({
      startY: 65,
      head: [["Komponen", "Uraian"]],
      body: [
        ["Dasar Hukum", item.dasar_hukum || "-"],
        ["Persyaratan", item.persyaratan || "-"],
        ["Waktu Pelayanan", item.waktu_pelayanan || "-"],
        ["Biaya / Tarif", item.biaya_tarif || "-"],
        ["Produk Pelayanan", item.produk_pelayanan || "-"],
        ["Fasilitas", item.fasilitas || "-"],
        ["Kompetensi Pelaksana", item.kompetensi_pelaksana || "-"],
        ["Pengawasan Internal", item.pengawasan_internal || "-"],
        ["Jumlah Pelaksana", item.jumlah_pelaksana?.toString() || "0"],
        ["Jaminan Pelayanan", item.jaminan_pelayanan || "-"],
        ["Jaminan Keamanan", item.jaminan_keamanan || "-"],
        ["Evaluasi Kinerja", item.evaluasi_kinerja || "-"],
      ],
      theme: "grid",
      headStyles: { fillColor: [41, 128, 185] },
    });

    doc.save(`Laporan_${item.nama_standar.substring(0, 20)}.pdf`);
    toast.success("Laporan berhasil diunduh");
  };

  // --- KOLOM TABEL ---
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
    {
      fieldId: "biaya", 
      label: "BIAYA",
      render: (item) => {
        const b = item.biaya_tarif?.toString().trim() ?? "";
        if (!b || /^gratis$/i.test(b)) {
          return <span className="text-sm text-black">Gratis</span>;
        }
        const numeric = Number(b.replace(/[^\d.-]/g, ""));
        if (numeric === 0) {
           return <span className="text-sm text-black">Gratis</span>;
        }
        if (!isNaN(numeric)) {
          return (
            <span className="text-sm text-black">
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              }).format(numeric)}
            </span>
          );
        }
        return <span className="text-sm text-black">{b}</span>;
      },
    },
    {
      fieldId: "status_validasi",
      label: "Status Validasi",
      render: (item) => {
        const status = item.status_validasi || "Menunggu Validasi";
        let color = "", icon = null;

        switch (status) {
            case "Disetujui":
                color = "bg-green-100 text-green-700 border-green-200";
                icon = <CheckCircle className="w-4 h-4 mr-1.5" />;
                break;
            case "Ditolak":
                color = "bg-red-100 text-red-700 border-red-200";
                icon = <XCircle className="w-4 h-4 mr-1.5" />;
                break;
            default:
                color = "bg-yellow-100 text-yellow-700 border-yellow-200";
                icon = <Clock className="w-4 h-4 mr-1.5" />;
                break;
        }

        return (
          <div className="flex justify-center w-full">
            <span className={`inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold border ${color}`}>
                {icon} {status}
            </span>
          </div>
        );
      },
    },
    {
      fieldId: "aksi",
      label: "Aksi",
      render: (item) => {
        const isApproved = item.status_validasi === "Disetujui";

        return (
            <div className="flex items-center justify-center gap-2">
            <Button
              onClick={() => router.push(`/pemda/dashboard/laporan/detail/${item.id_jenis_pelayanan}`)}
              className="px-3 py-1.5 text-xs font-semibold bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 shadow-sm flex items-center gap-1 h-8"
            >
              <FileText className="w-3.5 h-3.5" /> Detail
            </Button>

            {isApproved && (
                <Button
                    onClick={() => handleDownloadPDF(item)}
                    className="px-3 py-1.5 text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 shadow-sm flex items-center gap-1 h-8"
                >
                    <Download className="w-3.5 h-3.5" /> Unduh
                </Button>
            )}
          </div>
        );
      },
    },
  ];

  const filterOptions = [
    { key: "all" as FilterStatus, label: "Semua Status", count: layananData.length },
    { key: "Menunggu Validasi" as FilterStatus, label: "Menunggu Validasi", count: layananData.filter(item => item.status_validasi === "Menunggu Validasi").length },
    { key: "Ditolak" as FilterStatus, label: "Ditolak", count: layananData.filter(item => item.status_validasi === "Ditolak").length },
    { key: "Disetujui" as FilterStatus, label: "Disetujui", count: layananData.filter(item => item.status_validasi === "Disetujui").length },
  ];

  return (
    <div className="p-2">
      <div className="mb-6 -mt-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/pemda/dashboard"
                className="flex items-center gap-2 text-gray-700 hover:text-black transition-colors duration-200"
              >
                <House className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Laporan</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Laporan Standar Pelayanan
        </h1>
        <p className="text-gray-600">
          Berikut adalah daftar semua standar pelayanan berdasarkan OPD dan Tahun yang dipilih.
        </p>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div className="flex-1 max-w-md relative">
                 <Search 
                    className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" 
                 />
                 <Input
                    placeholder="Cari laporan..."
                    value={searchQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                    className="pl-8"
                 />
              </div>

              <div className="flex-1" />

              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-100 transition-all min-w-[180px] justify-between"
                    >
                      <span className={`font-medium ${getStatusColor(activeFilter)}`}>
                        {getFilterLabel(activeFilter)}
                      </span>
                      <ChevronDown className="w-4 h-4 text-gray-500" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64" align="end">
                    {filterOptions.map((filter) => (
                      <DropdownMenuItem
                        key={filter.key}
                        onClick={() => setActiveFilter(filter.key)}
                        className={`flex items-center justify-between py-3 px-4 cursor-pointer transition-colors ${activeFilter === filter.key
                          ? "bg-gray-100 border-l-4 border-l-gray-400"
                          : "hover:bg-gray-50"
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-2.5 h-2.5 rounded-full ${
                            filter.key === "Menunggu Validasi" ? "bg-yellow-500" :
                            filter.key === "Ditolak" ? "bg-red-500" :
                            filter.key === "Disetujui" ? "bg-green-500" : "bg-gray-500"
                            }`} />
                          <span className={`font-medium ${getStatusColor(filter.key)}`}>
                            {filter.label}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full border border-gray-200 font-medium">
                          {filter.count}
                        </span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <Table
              data={currentItems}
              columns={columns}
              isLoading={isLoading}
              emptyMessage={
                searchQuery || activeFilter !== "all"
                  ? `Tidak ditemukan laporan dengan filter yang dipilih`
                  : isTableVisible
                    ? "Tidak ada data laporan untuk OPD dan tahun ini."
                    : "Pilih OPD dan Tahun, lalu aktifkan tabel untuk melihat laporan."
              }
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