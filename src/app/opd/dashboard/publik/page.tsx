"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Cookies from 'js-cookie';
import toast, { Toaster } from 'react-hot-toast';
import { useLayananStore } from "@/types/layananStore"; // [BARU] Import Store

// Icons
import { 
  Eye, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Search, 
  FilterIcon,
  House,
  ChevronDown,
  FileText,
  Trash2 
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

import { Table, type Columns } from '@/components/table/table';
import { AlertNotification } from '@/app/ui/Alert';

// --- INTERFACE ---
interface FormPemohon {
  id: number;
  judul: string;
  nama_lengkap: string;
  jenis_layanan: number;
  status_validasi: string;
  created_at: string;
  
  // Relasi untuk Nama Layanan
  jenis_pelayanan_detail?: {
    nama_standar: string;
  };
}

interface UserCookie {
  id: number;
  id_opd: number;
}

// --- HELPER COOKIE ---
const getIdOpdFromCookie = (): number | null => {
  const userInfoCookie = Cookies.get("user_info");
  if (!userInfoCookie) return null;
  try {
    const parsed = JSON.parse(userInfoCookie) as UserCookie;
    return parsed.id_opd || null;
  } catch (e) {
    return null;
  }
};

// --- TYPE FILTER ---
type StatusFilter = "Disetujui" | "Ditolak" | "Menunggu Validasi" | null;

// --- HELPER FUNCTIONS (WARNA & LABEL) ---
const getFilterLabel = (status: StatusFilter) => {
  switch (status) {
    case "Disetujui": return "Status: Diterima";
    case "Ditolak": return "Status: Ditolak";
    case "Menunggu Validasi": return "Status: Menunggu";
    default: return "Semua Status";
  }
};

// Helper Warna Teks Dropdown Trigger
const getStatusTextColor = (status: string | null) => {
  switch (status) {
    case "Disetujui": return "text-emerald-600";
    case "Ditolak": return "text-red-600";
    case "Menunggu Validasi": return "text-amber-600";
    default: return "text-gray-600";
  }
};

// Helper Warna Dot Dropdown
const getStatusDotColor = (status: string | null) => {
  switch (status) {
    case "Disetujui": return "bg-emerald-500";
    case "Ditolak": return "bg-red-500";
    case "Menunggu Validasi": return "bg-amber-500";
    default: return "bg-gray-400";
  }
};

export default function LayananPublikPage() {
  const router = useRouter();
  
  // [BARU] Mengambil state dari Store Global
  const { isTableVisible, selectedYear } = useLayananStore(); 

  const [dataPengajuan, setDataPengajuan] = useState<FormPemohon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // State Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  // --- FETCH DATA ---
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const idOpd = getIdOpdFromCookie();

      // [BARU] Guard Clause: Jika Tabel belum aktif atau Tahun belum dipilih, stop fetch
      if (!idOpd || !isTableVisible || !selectedYear) {
        setDataPengajuan([]);
        setIsLoading(false);
        return;
      }

      try {
        // Beri sedikit delay agar transisi UI terasa
        await new Promise(resolve => setTimeout(resolve, 500));

        const response = await axios.get<{ data: FormPemohon[] }>(
          `${apiUrl}/form-pemohon/opd/${idOpd}`,
          { withCredentials: true }
        );
        
        // [BARU] Filter data berdasarkan Tahun yang dipilih di Store
        const allData = response.data.data || [];
        const yearFiltered = allData.filter(item => {
            const itemYear = new Date(item.created_at).getFullYear();
            return itemYear === selectedYear;
        });

        // Sort terbaru
        const sortedData = yearFiltered.sort((a, b) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        
        setDataPengajuan(sortedData);
      } catch (err: any) {
        console.error("Error:", err);
        if (err.response?.status !== 404) {
             AlertNotification("Gagal", "Gagal mengambil data.", "error", 3000, true);
        }
        setDataPengajuan([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [apiUrl, isTableVisible, selectedYear]); // [BARU] Dependency array update

  // --- FILTER LOGIC ---
  const filteredData = useMemo(() => {
    let result = dataPengajuan;

    // 1. Filter Status
    if (filterStatus) {
      result = result.filter((item) => {
        const status = item.status_validasi || "Menunggu Validasi"; 
        if (filterStatus === "Menunggu Validasi") {
            return status === "Menunggu" || status === "Menunggu Validasi"; 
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
    router.push(`/opd/dashboard/publik/detail/${item.id}`); 
  };

  // --- FILTER OPTIONS ---
  const filterOptions = [
    { key: null as StatusFilter, label: "Semua Status", count: dataPengajuan.length },
    { key: "Menunggu Validasi" as StatusFilter, label: "Menunggu", count: dataPengajuan.filter(i => i.status_validasi === "Menunggu" || i.status_validasi === "Menunggu Validasi").length },
    { key: "Disetujui" as StatusFilter, label: "Diterima", count: dataPengajuan.filter(i => i.status_validasi === "Disetujui").length },
    { key: "Ditolak" as StatusFilter, label: "Ditolak", count: dataPengajuan.filter(i => i.status_validasi === "Ditolak").length },
  ];

  // --- COLUMNS ---
  const columns: Columns<FormPemohon>[] = [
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
      fieldId: "nama_lengkap",
      label: "PEMOHON",
      render: (data) => <span className="font-bold text-gray-800 text-sm">{data.nama_lengkap}</span>
    },
    {
      fieldId: "judul",
      label: "JUDUL PENGAJUAN",
      render: (data) => <span>{data.judul}</span>
    },
    {
        fieldId: "jenis_layanan", 
        label: "LAYANAN TUJUAN",
        render: (data) => (
            <span className="text-sm text-black">
                {data.jenis_pelayanan_detail?.nama_standar || `Layanan #${data.jenis_layanan}`}
            </span>
        )
    },
    {
      fieldId: "status_validasi",
      label: "STATUS",
      render: (item) => {
        const status = item.status_validasi || "Menunggu Validasi";
        let color = "", icon = null;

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
      render: (data) => (
        <div className="flex justify-center">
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

  // [BARU] Logic Empty Message 3 Kondisi
  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) {
      return `Tidak ditemukan pengajuan dengan kata kunci "${searchQuery}".`;
    }
    // Jika tabel belum diaktifkan user (state awal)
    if (!isTableVisible) {
      return "Silakan pilih Bulan, Tahun, dan klik tombol Aktifkan untuk melihat data.";
    }
    // Jika sudah aktif tapi filter status bikin kosong
    if (filterStatus && filteredData.length === 0) {
      return `Tidak ada pengajuan dengan status "${filterStatus}".`;
    }
    // Jika sudah aktif dan benar-benar belum ada data
    return "Belum ada pengajuan layanan publik yang masuk pada periode ini.";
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
                Layanan Publik
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* HEADER SECTION */}
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">
            Layanan Publik (Masyarakat)
        </h1>
        <p className="text-gray-500 max-w-2xl mx-auto text-lg">
            Daftar permohonan yang masuk dari form publik (masyarakat umum).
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
                  placeholder="Cari Pemohon / Judul..."
                  className="pl-10 h-10 w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-100 transition-all rounded-md"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  // [BARU] Disable jika tabel belum aktif
                  disabled={!isTableVisible}
                />
              </div>

            {/* FILTER DROPDOWN (STYLE PEMDA) */}
            <div className="w-full sm:w-auto flex justify-end">
                <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button 
                        variant="outline" 
                        // [BARU] Disable jika tabel belum aktif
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
                            onClick={() => setFilterStatus(filter.key)}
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
                columns={columns}
                isLoading={isLoading}
                // [BARU] Menggunakan emptyMessage yang sudah dikondisikan
                emptyMessage={emptyMessage}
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