"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useLayananStore } from "@/types/layananStore";

// Icons
import { 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Search, 
  House, 
  ChevronDown,
  File 
} from 'lucide-react';

// UI Components
import {
  Card,
  CardContent,
} from '@/app/ui/card';
import { Button } from '@/app/ui/button';
import { Input } from "@/app/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/ui/dropdown-menu";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/app/ui/breadcrumb";
import { Table, type Columns } from '@/components/table/table';
import { AlertNotification } from '@/app/ui/Alert';
import { motion } from 'framer-motion';

import { DateRange } from "react-day-picker";

// --- INTERFACE ---
interface FormPemohon {
  id: number;
  judul: string;
  nama_lengkap: string;
  jenis_layanan: number;
  status_validasi: string;
  created_at: string;
  
  // Relasi
  jenis_pelayanan_detail?: {
    nama_standar: string;
  };
}

interface UserCookie {
  id: number;
  id_opd: number;
}

// --- TYPE FILTER ---
// Kita gunakan "Menunggu" sebagai key internal untuk merepresentasikan kondisi "Baru/Menunggu"
type StatusFilter = "Disetujui" | "Ditolak" | "Menunggu" | null;

// --- HELPER COOKIE ---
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

// Helper Warna Teks Dropdown
const getStatusTextColor = (status: StatusFilter) => {
  switch (status) {
    case "Disetujui": return "text-emerald-600";
    case "Ditolak": return "text-red-600";
    case "Menunggu": return "text-blue-600";
    default: return "text-gray-600";
  }
};

// Helper Warna Dot Dropdown
const getStatusDotColor = (status: StatusFilter) => {
  switch (status) {
    case "Disetujui": return "bg-emerald-500";
    case "Ditolak": return "bg-red-500";
    case "Menunggu": return "bg-blue-500";
    default: return "bg-gray-400";
  }
};

// Helper Label Filter (Agar konsisten tampil "Baru/Menunggu")
const getFilterLabel = (status: StatusFilter) => {
    switch (status) {
        case "Disetujui": return "Disetujui";
        case "Ditolak": return "Ditolak";
        case "Menunggu": return "Baru/Menunggu";
        default: return "Semua Status";
    }
}

export default function LaporanPublikPage() {
  const router = useRouter();

  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  
  // [UBAH 1] Gunakan selectedDate menggantikan selectedYear
  const { isTableVisible, selectedDate } = useLayananStore(); 
  
  const [dataPengajuan, setDataPengajuan] = useState<FormPemohon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  // Handler Pencarian dengan Loading
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setIsLoading(true);

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    searchTimeoutRef.current = setTimeout(() => {
      setIsLoading(false);
    }, 500);
  };

  // Handler Filter Status dengan Loading
  const handleFilterChange = (status: StatusFilter) => {
    setIsLoading(true);
    setFilterStatus(status);

    setTimeout(() => {
      setIsLoading(false);
    }, 600);
  };

  // --- FETCH DATA ---
// --- FETCH DATA (DEBUG VERSION) ---
  useEffect(() => {
    const fetchData = async () => {
      // 1. Ambil ID
      const idOpd = getIdOpdFromCookie();

      // DEBUG: Cek apa yang sebenarnya dibaca Frontend
      console.log("--- DEBUG LAPORAN PELAYANAN ---");
      console.log("1. ID OPD dari Cookie:", idOpd, typeof idOpd);
      console.log("2. URL API:", apiUrl);

      // 2. Validasi Ketat
      // Pastikan idOpd ada dan bukan 0
      if (!idOpd) {
        console.warn("Fetch Dibatalkan: ID OPD kosong/null.");
        setDataPengajuan([]);
        setIsLoading(false);
        return;
      }

      if (!isTableVisible || !selectedDate) {
        console.warn("Fetch Dibatalkan: Table belum aktif atau Tanggal belum dipilih.");
        setDataPengajuan([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        await new Promise(resolve => setTimeout(resolve, 500));

        // 3. Log URL Final sebelum ditembak
        const requestUrl = `${apiUrl}/form-pemohon/opd/${idOpd}`;
        console.log("3. Mengirim Request ke:", requestUrl);

        const response = await axios.get<{ data: FormPemohon[] }>(
          requestUrl,
          { withCredentials: true }
        );
        
        console.log("4. Response Sukses:", response.status);

        // --- FILTER LOGIC (Sama seperti sebelumnya) ---
        const allData = response.data.data || [];
        const range = selectedDate as unknown as DateRange | undefined;

        if (!range || !range.from) {
           setDataPengajuan([]);
           setIsLoading(false);
           return;
        }

        const startDate = new Date(range.from);
        startDate.setHours(0, 0, 0, 0);

        const endDate = range.to ? new Date(range.to) : new Date(startDate);
        endDate.setHours(23, 59, 59, 999);

        const dateFiltered = allData.filter(item => {
            const itemDate = new Date(item.created_at);
            return itemDate >= startDate && itemDate <= endDate;
        });

        // URUTAN KERJA: Prioritaskan Data Menunggu (Antrian Bank)
        const sortedData = dateFiltered.sort((a, b) => {
          // 1. CEK STATUS: Apakah data ini Masih Antri atau Sudah Selesai?
          // Anggap "Disetujui" dan "Ditolak" sebagai data Selesai (Done)
          const isDoneA = ["Disetujui", "Ditolak"].includes(a.status_validasi);
          const isDoneB = ["Disetujui", "Ditolak"].includes(b.status_validasi);

          // 2. PISAHKAN ZONA (Grouping)
          // Jika A masih Antri, dan B sudah Selesai -> A WAJIB DI ATAS (-1)
          if (!isDoneA && isDoneB) return -1;
          // Jika A sudah Selesai, dan B masih Antri -> B WAJIB DI ATAS (1) -> A turun
          if (isDoneA && !isDoneB) return 1;

          // 3. ATUR URUTAN DI DALAM MASING-MASING ZONA

          if (!isDoneA && !isDoneB) {
            // === ZONA ANTRIAN (Keduanya Status "Menunggu/Baru") ===
            // GUNAKAN LOGIKA BANK (FIFO):
            // Tanggal LAMA (a) dikurangi BARU (b) -> Hasil negatif -> A naik ke atas
            return (
              new Date(a.created_at).getTime() -
              new Date(b.created_at).getTime()
            );
          } else {
            // === ZONA RIWAYAT (Keduanya Status "Disetujui/Ditolak") ===
            // GUNAKAN LOGIKA ARSIP (LIFO):
            // Biasanya kita ingin melihat apa yang TERBARU kita kerjakan ada di tumpukan atas arsip.
            // Tanggal BARU (b) dikurangi LAMA (a) -> Hasil positif -> B naik ke atas
            return (
              new Date(b.created_at).getTime() -
              new Date(a.created_at).getTime()
            );
          }
        });
        
        setDataPengajuan(sortedData);

      } catch (error) {
        const err = error as { response?: { status: number; data: unknown } };

        // Log Error Lengkap
        console.error("!!! ERROR FETCHING DATA !!!", err);
        
        if (err.response) {
            console.error("Status:", err.response.status);
            console.error("Data Error:", err.response.data);
            
            // Alert Error 500
            if (err.response.status === 500) {
                 AlertNotification(
                    "Server Error", 
                    `Terjadi kesalahan di server backend saat memproses ID: ${idOpd}`, 
                    "error", 
                    5000, 
                    true
                );
            }
        }
        setDataPengajuan([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [apiUrl, isTableVisible, selectedDate]);
  
  // --- FILTER LOGIC ---
  const filteredData = useMemo(() => {
    let result = dataPengajuan;

    // 1. Filter Status (Dropdown)
    if (filterStatus) {
      result = result.filter((item) => {
         const status = item.status_validasi || "Menunggu";
         
         // Jika user pilih "Baru/Menunggu", tampilkan data status Baru ATAU Menunggu
         if (filterStatus === "Menunggu") {
            return status === "Menunggu" || status === "Baru" || status === "Menunggu Validasi";
         }
         return status === filterStatus;
      });
    }

    // 2. Filter Search
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.nama_lengkap?.toLowerCase().includes(lowerQuery) ||
          item.judul?.toLowerCase().includes(lowerQuery)
      );
    }
    return result;
  }, [dataPengajuan, filterStatus, searchQuery]);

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

  // --- HANDLER ---
  const handleDetail = (item: FormPemohon) => {
    router.push(`/opd/dashboard/laporan-pelayanan/detail/${item.id}`); 
  };

  // --- FILTER OPTIONS ---
  const filterOptions = [
    { key: null as StatusFilter, label: "Semua Status", count: dataPengajuan.length },
    { key: "Menunggu" as StatusFilter, label: "Baru/Menunggu", count: dataPengajuan.filter(i => (i.status_validasi || 'Menunggu') === 'Menunggu' || i.status_validasi === 'Baru').length },
    { key: "Disetujui" as StatusFilter, label: "Disetujui", count: dataPengajuan.filter(i => i.status_validasi === "Disetujui").length },
    { key: "Ditolak" as StatusFilter, label: "Ditolak", count: dataPengajuan.filter(i => i.status_validasi === "Ditolak").length },
  ];

  // --- COLUMNS ---
  const columns: Columns<FormPemohon>[] = [
    {
      fieldId: "no",
      label: "NO",
      render: (_, __, ___, rowIndex) => (
        <div className="w-full text-left pl-2">
            <span className="font-normal text-black text-base">
            {(currentPage - 1) * itemsPerPage + (rowIndex || 0) + 1}
            </span>
        </div>
      ),
    },
   {
      fieldId: "nama_lengkap",
      label: "PEMOHON",
      render: (data) => ( <div className="text-left"> <span className="font-normal text-black text-base">{data.nama_lengkap}</span> </div> )
    },
    {
      fieldId: "judul",
      label: "JUDUL PENGAJUAN",
      render: (data) => ( <div className="text-left"> <span className="font-normal text-black text-base">{data.judul}</span> </div> )
    },
    {
      fieldId: "jenis_layanan", 
        label: "LAYANAN TUJUAN",
        render: (data) => (
          <div className="text-left font-normal text-base">
            <span className="text-black">
              {data.jenis_pelayanan_detail?.nama_standar || `Layanan #${data.jenis_layanan}`}
              </span>
          </div>
      )
    },
    {
      fieldId: "status_validasi",
      label: "STATUS",
      render: (item) => {
        const status = item.status_validasi || "Menunggu";
        
        if (status === "Disetujui") {
            return (
                <div className="flex justify-start w-full">
                    <span className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold border bg-emerald-300 text-emerald-700 border-emerald-200">
                        <CheckCircle className="w-3.5 h-3.5 mr-1.5" /> Disetujui
                    </span>
                </div>
            );
        }
        
        if (status === "Ditolak") {
            return (
                <div className="flex justify-start w-full">
                    <span className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold border bg-red-100 text-red-700 border-red-200">
                        <AlertCircle className="w-3.5 h-3.5 mr-1.5" /> Ditolak
                    </span>
                </div>
            );
        }

        // Default: Baru / Menunggu
        return (
            <div className="flex justify-start w-full">
                <span className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold border bg-blue-100 text-blue-700 border-blue-200">
                    <File className="w-3.5 h-3.5 mr-1.5" /> Baru/Menunggu
                </span>
            </div>
        );
      },
    },
    {
      fieldId: "aksi",
      label: "AKSI",
      render: (data) => (
        <div className="flex justify-start">
          <Button 
            onClick={() => handleDetail(data)}
            className="px-3.5 py-1.5 h-9 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border border-gray-300 transition-all shadow-sm flex items-center gap-1.5"
            variant="outline" 
            size="sm" 
          >
            <FileText className="w-3.5 h-3.5" />
            Detail
          </Button>
        </div>
      )
    }
  ];

  // Logic Empty Message
  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) {
      return `Tidak ditemukan data dengan kata kunci "${searchQuery}".`;
    }
    // [UBAH 5] Pesan jika tabel tidak aktif (tanggal belum dipilih)
    if (!isTableVisible) {
      return "Pilih Tanggal pada menu atas, lalu klik tombol Aktifkan untuk melihat laporan.";
    }
    if (filterStatus && filteredData.length === 0) {
        return `Tidak ada data dengan status "${getFilterLabel(filterStatus)}".`;
    }
    return "Belum ada data laporan layanan publik.";
  }, [filterStatus, searchQuery, filteredData.length, isTableVisible]);

  return (
    <div className="p-2 min-h-screen w-full">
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
                Laporan Publik
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* HEADER SECTION */}
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">
            Laporan Layanan Publik
        </h1>
        <p className="text-gray-500 max-w-2xl mx-auto text-lg">
            Rekapitulasi seluruh permohonan masyarakat (Baru, Disetujui, dan Ditolak).
        </p>
      </div>

      {/* CARD UTAMA */}
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white">
        <CardContent className="p-6">
          
          {/* TOOLBAR: SEARCH & FILTER */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
            
            {/* SEARCH INPUT */}
             <div className="relative w-full sm:w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Cari Riwayat..."
                  className="pl-10 h-10 w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-100 transition-all rounded-md"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  disabled={!isTableVisible}
                />
              </div>

            {/* FILTER DROPDOWN */}
            <div className="w-full sm:w-auto flex justify-end">
                <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button 
                        variant="outline" 
                        disabled={!isTableVisible}
                        className="h-10 px-4 min-w-[200px] justify-between bg-white border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md font-medium shadow-sm"
                    >
                        <span className={`flex items-center gap-2 ${getStatusTextColor(filterStatus)}`}>
                           {filterStatus && (
                              <div className={`w-2 h-2 rounded-full ${getStatusDotColor(filterStatus)}`} />
                           )}
                           {getFilterLabel(filterStatus)} 
                        </span>
                        <ChevronDown className="w-4 h-4 text-gray-500 ml-2 opacity-50" />
                    </Button>
                </DropdownMenuTrigger>
                
                <DropdownMenuContent className="w-64" align="end">
                    {filterOptions.map((filter) => (
                        <DropdownMenuItem 
                            key={filter.label}
                            onClick={() => handleFilterChange(filter.key)}
                            className={`flex items-center justify-between py-3 px-4 cursor-pointer transition-colors ${
                                filterStatus === filter.key 
                                ? "bg-gray-100 border-l-4 border-l-gray-400" 
                                : "hover:bg-gray-50"
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`w-2.5 h-2.5 rounded-full ${getStatusDotColor(filter.key)}`} />
                                <span className={`font-medium ${getStatusTextColor(filter.key)}`}>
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

          {/* TABEL */}
          <div className="rounded-lg border border-gray-100 overflow-hidden">
              <Table<FormPemohon>
                data={currentItems}
                totalDataCount={filteredData.length}
                columns={columns}
                isLoading={isLoading}
                emptyMessage={emptyMessage}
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