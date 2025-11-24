"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";
import toast, { Toaster } from "react-hot-toast";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { useLayananStore } from "@/types/layananStore"; // [BARU] Import Store

// Icons
import {
  FileText,
  CheckCircle,
  AlertCircle,
  Clock,
  Search,
  House,
  ChevronDown,
} from "lucide-react";

// UI Components
import {
  Card,
  CardContent,
} from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/app/ui/dropdown-menu";

import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/app/ui/breadcrumb";

import { Table, type Columns } from "@/components/table/table";

// Types
import { JenisPelayanan, OPD } from "@/types/layanan";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

interface UserCookie {
  id: number;
  id_opd: number;
}

type LaporanData = JenisPelayanan & {
  validator_nama?: string | null;
};

// Tipe Status
type StatusFilter = "Disetujui" | "Ditolak" | "Menunggu Validasi" | null;

// --- HELPER FUNCTIONS ---

const getFilterLabel = (status: StatusFilter) => {
  switch (status) {
    case "Disetujui": return "Status: Diterima";
    case "Ditolak": return "Status: Ditolak";
    case "Menunggu Validasi": return "Status: Menunggu";
    default: return "Semua Status";
  }
};

// Helper Warna Teks (Sesuai Request Abang)
const getStatusColor = (status: StatusFilter) => {
  switch (status) {
    case "Menunggu Validasi": return "text-yellow-600";
    case "Ditolak": return "text-red-600";
    case "Disetujui": return "text-green-600";
    default: return "text-gray-600";
  }
};

export default function LaporanPage() {
  const router = useRouter();
  
  // [BARU] Mengambil state dari Store Global
  const { isTableVisible, selectedYear } = useLayananStore(); 

  const [data, setData] = useState<LaporanData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  // selectedOpd lokal tidak terlalu dibutuhkan jika hanya untuk display nama, 
  // tapi kita biarkan jika ada kegunaan lain.
  const [selectedOpd, setSelectedOpd] = useState<OPD | null>(null);
  
  // State Filter & Search
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  // --- FETCH DATA ---
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const userInfoCookie = Cookies.get("user_info");
      
      if (!userInfoCookie) {
        toast.error("Sesi tidak ditemukan. Silakan login kembali.");
        setData([]);
        setIsLoading(false);
        return;
      }

      // [BARU] Guard Clause: Jika Tabel belum aktif atau Tahun belum dipilih, stop fetch
      if (!isTableVisible || !selectedYear) {
        setData([]);
        setIsLoading(false);
        return;
      }

      try {
        const parsed = JSON.parse(userInfoCookie) as UserCookie;
        const opdId = parsed?.id_opd;
        if (!opdId) {
          toast.error("ID OPD tidak ditemukan dalam sesi Anda.");
          setData([]);
          setIsLoading(false);
          return;
        }
        
        // Fetch OPD Info (Optional, tergantung kebutuhan UI)
        try {
             const opdResp = await axios.get<{ data: OPD }>(`${apiUrl}/opd/${opdId}`);
             setSelectedOpd(opdResp.data.data);
        } catch (e) { console.error("Failed to fetch OPD info", e)}

        // Beri delay sedikit agar transisi terasa
        await new Promise(r => setTimeout(r, 500));

        // Fetch Data Standar Pelayanan
        const resp = await axios.get<{ data: JenisPelayanan[] }>(
          `${apiUrl}/standar-pelayanan/opd/${encodeURIComponent(String(opdId))}`,
          { withCredentials: true }
        );
        
        if (resp.data && Array.isArray(resp.data.data)) {
          const processed: LaporanData[] = resp.data.data.map((it) => ({
            ...it,
            validator_nama: (it as any).validator_pemda?.nama || null,
          }));

          // [BARU] Filter berdasarkan Tahun dari Store
          const yearFiltered = processed.filter(item => {
             const itemYear = new Date(item.created_at).getFullYear();
             return itemYear === selectedYear;
          });

          const sortedData = yearFiltered.sort((a, b) => {
            const dateA = new Date(a.created_at).getTime();
            const dateB = new Date(b.created_at).getTime();
            return dateB - dateA;
          });
          setData(sortedData);
        } else {
          setData([]);
        }
      } catch (err) {
        console.error("Gagal mengambil data:", err);
        toast.error("Gagal memuat data standar pelayanan.");
        setData([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [isTableVisible, selectedYear]); // [BARU] Tambahkan dependency store

  // --- FILTER LOGIC ---
  const filteredData = useMemo(() => {
    let result = data;

    // Filter Status
    if (filterStatus) {
      result = result.filter((item) => {
        const status = item.status_validasi || "Menunggu Validasi";
        return status === filterStatus;
      });
    }

    // Filter Search
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter((item) =>
        item.nama_standar?.toLowerCase().includes(lowerQuery)
      );
    }

    return result;
  }, [data, filterStatus, searchQuery]);

  // --- PAGINATION LOGIC ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  useEffect(() => {
     setCurrentPage(1);
  }, [searchQuery, filterStatus]);

  const handleDownloadPDF = async (item: LaporanData) => {
     const doc = new jsPDF();
     doc.text(`Laporan: ${item.nama_standar}`, 10, 10);
     doc.save(`${item.nama_standar}.pdf`);
     toast.success("PDF Berhasil diunduh");
  };

  // --- FILTER OPTIONS ---
  const filterOptions = [
    { key: null as StatusFilter, label: "Semua Status", count: data.length },
    { key: "Menunggu Validasi" as StatusFilter, label: "Menunggu Validasi", count: data.filter(item => (item.status_validasi || "Menunggu Validasi") === "Menunggu Validasi").length },
    { key: "Disetujui" as StatusFilter, label: "Disetujui", count: data.filter(item => item.status_validasi === "Disetujui").length },
    { key: "Ditolak" as StatusFilter, label: "Ditolak", count: data.filter(item => item.status_validasi === "Ditolak").length },
  ];

  // --- DEFINISI KOLOM ---
  const columns: Columns<LaporanData>[] = [
    {
      fieldId: "no",
      label: "NO",
      render: (_, __, ___, rowIndex) => (
        <div className="w-full text-center">
            <span className="font-semibold text-gray-700">
            {(currentPage - 1) * itemsPerPage + (rowIndex || 0) + 1}
            </span>
        </div>
      ),
    },
    { 
        fieldId: "nama_standar", 
        label: "NAMA STANDAR",
        render: (item) => <span className="font-bold text-gray-800 text-sm">{item.nama_standar}</span>
    },
    {
      fieldId: "biaya",
      label: "BIAYA",
      render: (item) => {
        const b = item.biaya_tarif?.toString().trim() ?? "";
        if (!b || /^gratis$/i.test(b)) return <span className="text-sm text-black">Gratis</span>;
        
        const numeric = Number(b.replace(/[^\d.-]/g, ""));
        if (!isNaN(numeric)) {
          return (
             <span className="text-sm text-black">
                {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(numeric)}
             </span>
          );
        }
        return <span className="text-sm text-black">{b}</span>;
      },
    },
    {
      fieldId: "status_validasi",
      label: "STATUS VALIDASI",
      render: (item) => {
        let color = "", icon = null;
        const status = item.status_validasi || "Menunggu Validasi";
        
        switch (status) {
          case "Disetujui":
            color = "bg-emerald-100 text-emerald-700 border-emerald-200";
            icon = <CheckCircle className="w-3.5 h-3.5 mr-1.5" />;
            break;
          case "Ditolak":
            color = "bg-red-100 text-red-700 border-red-200";
            icon = <AlertCircle className="w-3.5 h-3.5 mr-1.5" />;
            break;
          default: // Menunggu
            color = "bg-amber-100 text-amber-700 border-amber-200";
            icon = <Clock className="w-3.5 h-3.5 mr-1.5" />;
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
      label: "AKSI",
      render: (item) => {
        return (
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/opd/dashboard/laporan/detail/${item.id_jenis_pelayanan}`)}
              className="px-3.5 py-1.5 h-9 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border border-gray-300 transition-all shadow-sm flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              Detail
            </Button>
          </div>
        );
      },
    },
  ];

  // [BARU] Logic Empty Message 3 Kondisi
  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) {
      return `Tidak ditemukan standar pelayanan dengan nama "${searchQuery}".`;
    }
    // Jika tabel belum diaktifkan (State awal)
    if (!isTableVisible) {
      return "Silakan pilih Bulan, Tahun, dan klik tombol Aktifkan untuk melihat data.";
    }
    // Jika sudah aktif tapi hasil filter kosong
    if (filterStatus && filteredData.length === 0) {
       return `Tidak ada data dengan status "${filterStatus}".`;
    }
    // Jika aktif tapi belum ada data sama sekali
    return "Tidak ada data standar pelayanan untuk OPD ini pada tahun terpilih.";
  }, [filterStatus, searchQuery, filteredData.length, isTableVisible]);

  return (
    <div className="p-2 min-h-screen w-full">
      <Toaster position="top-center" />
      
      {/* BREADCRUMB */}
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200">
                <House className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Laporan
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* HEADER SECTION */}
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">
            Laporan Standar Pelayanan
        </h1>
        <p className="text-gray-500 max-w-2xl mx-auto text-lg">
            Berikut adalah daftar semua standar pelayanan berdasarkan OPD dan Tahun yang dipilih.
        </p>
      </div>

      {/* CARD UTAMA */}
      <Card className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white">
        <CardContent className="p-6">
          
          {/* TOOLBAR: SEARCH & FILTER */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
            
            {/* SEARCH INPUT */}
             <div className="relative w-full sm:w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Cari laporan..."
                  className="pl-10 h-10 w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-100 transition-all rounded-md"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  // [BARU] Disable saat tabel tidak aktif
                  disabled={!isTableVisible}
                />
              </div>

            {/* DROPDOWN FILTER DI SISI KANAN */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      // [BARU] Disable saat tabel tidak aktif
                      disabled={!isTableVisible}
                      className="flex items-center gap-2 px-6 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-100 hover:text-gray-800 transition-all min-w-[180px] justify-between"
                    >
                      <span className={`font-medium ${getStatusColor(filterStatus)}`}>
                        {getFilterLabel(filterStatus)}
                      </span>
                      <ChevronDown className="w-4 h-4 text-gray-500" />
                    </Button>
                  </DropdownMenuTrigger>
                  
                  <DropdownMenuContent className="w-64" align="end">
                    {filterOptions.map((filter) => (
                      <DropdownMenuItem
                        key={filter.label}
                        onClick={() => setFilterStatus(filter.key)}
                        className={`flex items-center justify-between py-3 px-4 cursor-pointer transition-colors ${filterStatus === filter.key
                            ? "bg-gray-100 border-l-4 border-l-gray-400"
                            : "hover:bg-gray-50"
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          {/* Logic Bulatan Warna (Dot) */}
                          <div className={`w-2 h-2 rounded-full ${
                              filter.key === "Menunggu Validasi" ? "bg-yellow-500" :
                              filter.key === "Ditolak" ? "bg-red-500" :
                              filter.key === "Disetujui" ? "bg-green-500" :
                              "bg-gray-500" // Warna abu-abu untuk "Semua Status"
                            }`} />
                          
                          {/* Logic Warna Teks */}
                          <span className={`font-medium ${getStatusColor(filter.key)}`}>
                            {filter.label}
                          </span>
                        </div>
                        
                        {/* Badge Jumlah Data */}
                        <span className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded-full font-medium">
                          {filter.count}
                        </span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
            </div>
          </div>

          {/* TABEL */}
          <div className="rounded-lg border border-gray-100 overflow-hidden">
              <Table<LaporanData>
                data={currentItems}
                columns={columns}
                isLoading={isLoading}
                // [BARU] Menggunakan emptyMessage 3 kondisi
                emptyMessage={emptyMessage}
                // Pagination Props
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                itemsPerPage={itemsPerPage}
              />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}