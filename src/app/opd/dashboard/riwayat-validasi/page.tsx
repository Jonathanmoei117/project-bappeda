"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

// Import Store (Koneksi ke Top Bar)
import { useLayananStore } from "@/types/layananStore";

// Ikon
import { Clock, CheckCircle, FileText, Search, House, XCircle, ChevronDown, History } from "lucide-react";

// Komponen UI
import { Card, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/app/ui/dropdown-menu";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";
import { AlertNotification } from "@/app/ui/Alert"; 
import { Table, type Columns } from "@/components/table/table";
import { FormPengajuan } from "@/types/layanan";

import { DateRange } from "react-day-picker";

// --- TYPE DEFINITION ---
// Tambahan agar TypeScript mengenali updated_at tanpa error
interface RiwayatPengajuan extends FormPengajuan {
  updated_at?: string; 
  id?: number;
}

interface UserCookie {
  id: number;
  id_opd: number;
}

type StatusFilter = "Baru" | "Selesai" | "Ditolak" | null;

// --- HELPER STATUS WARNA ---
const getStatusColor = (status: string | null) => {
  switch (status) {
    case "Selesai": return "text-emerald-600";
    case "Ditolak": return "text-red-600";
    case "Baru": return "text-amber-600"; 
    default: return "text-gray-600";
  }
};

const getStatusDotColor = (status: string | null) => {
  switch (status) {
    case "Selesai": return "bg-emerald-500";
    case "Ditolak": return "bg-red-500";
    case "Baru": return "bg-amber-500"; 
    default: return "bg-gray-400";
  }
};

const formatStatus = (status: string | null) => {
  const label = status || "Baru"; 
  const baseClass = "px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-2 border ";

  switch (label) {
    case "Selesai":
      return <span className={baseClass + "bg-emerald-300 text-emerald-900 border-emerald-200"}><CheckCircle className="w-3.5 h-3.5" /> Disetujui</span>;
    case "Ditolak":
      return <span className={baseClass + "bg-red-300 text-red-900 border-red-200"}><XCircle className="w-3.5 h-3.5" /> Ditolak</span>;
    case "Baru":
      return <span className={baseClass + "bg-amber-300 text-amber-900 border-amber-200"}><Clock className="w-3.5 h-3.5" /> Menunggu</span>;
    default: 
      return <span className={baseClass + "bg-gray-200 text-gray-700 border-gray-300"}>-</span>;
  }
};

const getIdOpdFromCookie = (): number | null => {
  const userInfoCookie = Cookies.get("user_info");
  if (!userInfoCookie) return null;
  try {
    const parsed = JSON.parse(userInfoCookie) as UserCookie;
    return parsed.id_opd || null;
  } catch {
    return null;
  }
};

// =======================================================
// === MAIN COMPONENT (HALAMAN TABEL) ===
// =======================================================
export default function RiwayatValidasiPage() {
  const { isTableVisible, selectedDate } = useLayananStore();

  const [dataRiwayat, setDataRiwayat] = useState<RiwayatPengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  
  // Pagination State (5 Data per halaman)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5); 
  
  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
  const currentIdOpd = getIdOpdFromCookie();
  
  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  // --- HANDLER SEARCH ---
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setIsLoading(true);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      setIsLoading(false);
    }, 500); 
  };

  // --- HANDLER FILTER ---
  const handleFilterChange = (status: StatusFilter) => {
    setIsLoading(true);
    setFilterStatus(status);
    setTimeout(() => {
      setIsLoading(false);
    }, 600);
  };

  // --- FETCH DATA ---
  useEffect(() => {
    if (!currentIdOpd) {
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);

      // Cek Top Bar: Jika belum aktif atau tanggal kosong -> Reset Data
      if (!isTableVisible || !selectedDate) {
        setDataRiwayat([]);
        setIsLoading(false);
        return;
      }

      try {
        await new Promise((r) => setTimeout(r, 500)); 

        // 1. Ambil Data Keluar & Masuk
        const reqSent = axios.get<RiwayatPengajuan[]>(
          `${apiUrl}/my-opd/pengajuan?id_opd_pengirim=${currentIdOpd}`,
          { withCredentials: true }
        );

        const reqInbox = axios.get<RiwayatPengajuan[]>(
          `${apiUrl}/my-opd/pengajuan?tujuan_opd=${currentIdOpd}`,
          { withCredentials: true }
        );

        const [resSent, resInbox] = await Promise.all([reqSent, reqInbox]);
        const allData = [...(resSent.data || []), ...(resInbox.data || [])];
        const uniqueData = Array.from(new Map(allData.map(item => [item.id_form_pengajuan, item])).values());

        // 2. Filter Tanggal (Sesuai Top Bar)
        const range = selectedDate as unknown as DateRange | undefined;

        if (!range || !range.from) {
             setDataRiwayat([]);
             setIsLoading(false);
             return;
        }

        const startDate = new Date(range.from);
        startDate.setHours(0, 0, 0, 0);

        const endDate = range.to ? new Date(range.to) : new Date(startDate);
        endDate.setHours(23, 59, 59, 999);

        const filteredByDate = uniqueData.filter(item => {
           const itemDate = new Date(item.created_at);
           return itemDate >= startDate && itemDate <= endDate;
        });

        // 3. Filter Status (Ambil Semua: Baru, Selesai, Ditolak)
        const historyData = filteredByDate.filter(item => 
          ["Baru", "Selesai", "Ditolak"].includes(item.status_proses || "Baru")
        );

        // 4. SORTING CERDAS (HYBRID BANK SYSTEM)
        const sortedData = historyData.sort((a, b) => {
            const statusA = a.status_proses || "Baru";
            const statusB = b.status_proses || "Baru";

            const isWaitingA = statusA === "Baru";
            const isWaitingB = statusB === "Baru";

            // A. Prioritas "Baru" selalu di Paling Atas
            if (isWaitingA && !isWaitingB) return -1;
            if (!isWaitingA && isWaitingB) return 1;

            // B. Jika Sama-sama "Baru" -> FIFO (Sistem Bank: Yang lama di atas)
            if (isWaitingA && isWaitingB) {
                return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
            }

            // C. Jika Sama-sama Selesai/Ditolak -> LIFO (Sistem Arsip: Yang baru selesai di atas)
            const timeA = new Date(a.updated_at || a.created_at).getTime();
            const timeB = new Date(b.updated_at || b.created_at).getTime();
            return timeB - timeA;
        });

        setDataRiwayat(sortedData);

      } catch (err) { 
        console.error("Gagal mengambil data:", err);
        AlertNotification("Gagal Memuat Data", "Terjadi kesalahan koneksi.", "error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [apiUrl, currentIdOpd, isTableVisible, selectedDate]);

  // --- FILTER LOCAL (Search & Dropdown) ---
  const filteredData = useMemo(() => {
    let result = dataRiwayat;
    
    if (filterStatus) {
      result = result.filter((item) => (item.status_proses || "Baru") === filterStatus);
    }
    
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.judul_pengajuan?.toLowerCase().includes(lowerQuery) ||
          item.nama_pemohon_lengkap?.toLowerCase().includes(lowerQuery) ||
          item.instansi_pemohon?.toLowerCase().includes(lowerQuery)
      );
    }
    return result;
  }, [dataRiwayat, filterStatus, searchQuery]);

  // --- PAGINATION ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setIsLoading(true);
    setCurrentPage(page);
    setTimeout(() => { setIsLoading(false); }, 600);
  };
  
  useEffect(() => { setCurrentPage(1); }, [searchQuery, filterStatus]);

  // --- NAVIGASI DETAIL ---
  const handleDetail = (item: RiwayatPengajuan) => {
    // Pastikan ID ada
    const validId = item.id_form_pengajuan || item.id;
    if (!validId) return;

    // Arahkan ke folder detail yang benar
    router.push(`/opd/dashboard/riwayat-validasi/detail/${validId}`);
  };

  const filterOptions = [
    { key: null as StatusFilter, label: "Semua Data", count: dataRiwayat.length },
    { key: "Baru" as StatusFilter, label: "Menunggu", count: dataRiwayat.filter(item => (item.status_proses || "Baru") === "Baru").length },
    { key: "Selesai" as StatusFilter, label: "Disetujui", count: dataRiwayat.filter(item => item.status_proses === "Selesai").length },
    { key: "Ditolak" as StatusFilter, label: "Ditolak", count: dataRiwayat.filter(item => item.status_proses === "Ditolak").length },
  ];

  // === DEFINISI KOLOM TABEL ===
  const columns: Columns<RiwayatPengajuan>[] = [
    {
      fieldId: "no",
      label: "NO",
      render: (_, __, ___, rowIndex) => (
        <div className="w-full text-left pl-2 text-base font-normal text-black ">
          {(currentPage - 1) * itemsPerPage + (rowIndex || 0) + 1}
        </div>
      ),
    },
    {
      fieldId: "judul_pengajuan",
      label: "JUDUL KEGIATAN",
      render: (data) => (
         <div className="text-left">
           <span className="text-black text-base leading-tight font-normal">
             {data.judul_pengajuan}
           </span>
         </div>
      ),
    },
    {
      fieldId: "instansi_pemohon",
      label: "INSTANSI / OPD PEMOHON",
      render: (data) => (
        <div className="text-left">
          <span className="text-base text-black font-normal">
            {data.instansi_pemohon || data.nama_pemohon_lengkap}
          </span>
        </div>
      ),
    },
    {
      fieldId: "status_proses",
      label: "STATUS TERKINI",
      render: (data) => (
        <div className="flex justify-start items-center w-full">
          {formatStatus(data.status_proses)}
        </div>
      ),
    },
    {
      fieldId: "aksi",
      label: "AKSI",
      render: (data) => (
        <div className="flex justify-start">
          <Button
            onClick={(e) => {
              e.stopPropagation();
              handleDetail(data);
            }}
            className="px-3.5 py-1.5 h-9 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border border-gray-300 transition-all shadow-sm flex items-center gap-1.5"
            variant="outline"
          >
            <FileText className="w-4 h-4" />
            Detail
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-2 min-h-screen w-full">
      {/* BREADCRUMB */}
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black">
                <House className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Riwayat & Validasi
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* JUDUL HEADER */}
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-3">
          <History className="w-8 h-8 text-blue-600" />
          Riwayat & Validasi
        </h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">
          Daftar semua pengajuan (Masuk, Keluar, Menunggu, & Selesai).
        </p>
      </div>

      {/* CARD KONTEN */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card className="border border-gray-200 shadow-sm bg-white rounded-xl overflow-hidden">
          <CardContent className="p-6">
            
            {/* SEARCH & FILTER BAR */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
              <div className="relative w-full sm:w-[280px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text" placeholder="Cari judul atau instansi..."
                  className="pl-10 h-10 w-full"
                  value={searchQuery} 
                  onChange={handleSearchChange}  
                  disabled={!isTableVisible} 
                />
              </div>

              <div className="w-full sm:w-auto flex justify-end">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" disabled={!isTableVisible} className="h-10 px-4 min-w-[200px] justify-between">
                        <span className={`flex items-center gap-2 ${getStatusColor(filterStatus)}`}>
                           {filterStatus && <div className={`w-2 h-2 rounded-full ${getStatusDotColor(filterStatus)}`} />}
                           {filterStatus ? (filterStatus === "Baru" ? "Menunggu" : filterStatus) : "Semua Status"}
                        </span>
                        <ChevronDown className="w-4 h-4 text-gray-500 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64" align="end">
                    {filterOptions.map((filter) => (
                      <DropdownMenuItem key={filter.label} onClick={() => handleFilterChange(filter.key)} className="flex justify-between py-3">
                        <span className={getStatusColor(filter.key)}>{filter.label}</span>
                        <span className="text-xs bg-gray-100 text-gray-600 rounded-full px-2">{filter.count}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* TABEL */}
            <div className="rounded-lg border border-gray-100 overflow-hidden">
              <Table<RiwayatPengajuan>
                data={currentItems}
                totalDataCount={filteredData.length}
                columns={columns}
                isLoading={isLoading}
                emptyMessage={
                   isTableVisible 
                   ? "Belum ada data pengajuan pada periode ini." 
                   : "Pilih Tanggal pada menu atas dan klik Aktifkan untuk melihat data."
                }
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                itemsPerPage={itemsPerPage}
              />
            </div>

          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}