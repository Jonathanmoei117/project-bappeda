"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { motion } from "framer-motion";
import {
  Eye,
  Edit,
  Trash2,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Search,
  ChevronDown,
  House,
  XCircle,
} from "lucide-react";

// === KOMPONEN UI & CUSTOM ===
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
import { AlertNotification, AlertQuestion } from "@/app/ui/Alert";
import { Table, type Columns } from "@/components/table/table";
import { useRouter } from "next/navigation"; 

// === TYPE DEFINITIONS ===
import { FormPengajuan } from "@/types/layanan";

interface UserCookie {
  id: number;
  id_opd: number;
}

type StatusFilter = "Baru" | "Diproses" | "Selesai" | "Ditolak" | null;

// =======================================================
// === HELPER FUNCTIONS ===
// =======================================================

const formatStatus = (status: string | null) => {
  const label = status || "Baru";
  let baseClass = "px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-2 border transition-colors duration-200 ";

  switch (label) {
    case "Selesai":
      return (
        <span className={baseClass + "bg-emerald-100 text-emerald-700 border-emerald-200"}>
          <CheckCircle className="w-3.5 h-3.5" /> Selesai
        </span>
      );
    case "Ditolak":
      return (
        <span className={baseClass + "bg-red-100 text-red-700 border-red-200"}>
          <XCircle className="w-3.5 h-3.5" /> Ditolak
        </span>
      );
    case "Diproses":
      return (
        <span className={baseClass + "bg-amber-100 text-amber-700 border-amber-200"}>
          <Clock className="w-3.5 h-3.5" /> Diproses
        </span>
      );
    default: // "Baru"
      return (
        <span className={baseClass + "bg-blue-100 text-blue-700 border-blue-200"}>
          <FileText className="w-3.5 h-3.5" /> Baru
        </span>
      );
  }
};

const getFilterLabel = (status: StatusFilter) => {
  switch (status) {
    case "Selesai": return "Selesai";
    case "Ditolak": return "Ditolak";
    case "Diproses": return "Diproses";
    case "Baru": return "Baru";
    default: return "Semua Status";
  }
};

// [BARU] Helper Warna Teks untuk Filter (Sama dengan Pemda)
const getStatusColorText = (filterKey: StatusFilter): string => {
  switch (filterKey) {
    case "Baru": return "text-blue-600";
    case "Diproses": return "text-amber-600";
    case "Selesai": return "text-emerald-600";
    case "Ditolak": return "text-red-600";
    default: return "text-gray-600";
  }
};

const getIdOpdFromCookie = (): number | null => {
  const userInfoCookie = Cookies.get("user_info");
  if (!userInfoCookie) return null;
  try {
    const parsed = JSON.parse(userInfoCookie) as UserCookie;
    return parsed.id_opd || null;
  } catch (e) {
    console.error("Gagal parse cookie:", e);
    return null;
  }
};

// =======================================================
// === MAIN COMPONENT ===
// =======================================================
export default function PengajuanInternalPage() {
  
  // === STATE ===
  const [dataPengajuan, setDataPengajuan] = useState<FormPengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5); 

  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  // === FETCH DATA ===
  useEffect(() => {
    const currentIdOpd = getIdOpdFromCookie();
    if (!currentIdOpd) {
      AlertNotification("Sesi Tidak Ditemukan", "Sesi OPD tidak ditemukan. Silakan login ulang.", "error");
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get<FormPengajuan[]>(
          `${apiUrl}/pengajuan?id_opd=${currentIdOpd}`,
          { withCredentials: true }
        );
        const sortedData = response.data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setDataPengajuan(sortedData);
      } catch (err: any) {
        console.error("Gagal mengambil data:", err);
        const errorDetail = err.response?.data?.error || "Terjadi kesalahan pada server.";
        if (err.response?.status !== 404) {
           AlertNotification("Gagal Memuat Data", errorDetail, "error");
        }
        setDataPengajuan([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [apiUrl]);

  // === FILTER LOGIC ===
  const filteredData = useMemo(() => {
    let result = dataPengajuan;

    if (filterStatus) {
      result = result.filter(item => (item.status_proses || "Baru") === filterStatus);
    }

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(item =>
        item.judul_pengajuan?.toLowerCase().includes(lowerQuery) ||
        item.nama_pemohon_lengkap?.toLowerCase().includes(lowerQuery) ||
        item.instansi_pemohon?.toLowerCase().includes(lowerQuery)
      );
    }
    return result;
  }, [dataPengajuan, filterStatus, searchQuery]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) return `Tidak ditemukan data "${searchQuery}".`;
    if (filterStatus && filteredData.length === 0) return `Tidak ada data status "${filterStatus}".`;
    return "Belum ada pengajuan layanan yang masuk.";
  }, [filterStatus, searchQuery, filteredData.length]);


  // === HANDLERS ===
  const handleDetail = (item: FormPengajuan) => {
    router.push(`/opd/dashboard/pengajuan-internal/detail/${item.id_form_pengajuan}`);
  };

  const handleDelete = async (id: number) => {
    const result = await AlertQuestion("Konfirmasi Hapus", "Yakin ingin menghapus pengajuan ini?", "warning", "Ya, Hapus!", "Batal");
    if (result.isConfirmed) {
       AlertNotification("Simulasi", "Data dihapus dari tampilan (Simulasi).", "success");
       setDataPengajuan((prev) => prev.filter(item => item.id_form_pengajuan !== id));
    }
  };

  // === FILTER OPTIONS (Untuk Dropdown) ===
  const filterOptions = [
    { key: null as StatusFilter, label: "Semua Status", count: dataPengajuan.length },
    { key: "Baru" as StatusFilter, label: "Baru", count: dataPengajuan.filter(item => (item.status_proses || "Baru") === "Baru").length },
    { key: "Diproses" as StatusFilter, label: "Diproses", count: dataPengajuan.filter(item => item.status_proses === "Diproses").length },
    { key: "Selesai" as StatusFilter, label: "Selesai", count: dataPengajuan.filter(item => item.status_proses === "Selesai").length },
    { key: "Ditolak" as StatusFilter, label: "Ditolak", count: dataPengajuan.filter(item => item.status_proses === "Ditolak").length },
  ];

  // === DEFINISI KOLOM TABEL ===
  const columns: Columns<FormPengajuan>[] = [
    {
      fieldId: "no",
      label: "NO",
      render: (_, __, ___, rowIndex) => (
        // Bungkus dengan div w-full text-center agar pasti di tengah
        <div className="w-full text-center">
          <span className="font-medium text-gray-700">
             {/* Rumus biar nomornya lanjut terus antar halaman */}
             {(currentPage - 1) * itemsPerPage + (rowIndex || 0) + 1}
          </span>
        </div>
      ),
    },
    {
      fieldId: "judul_pengajuan",
      label: "JUDUL PENGAJUAN",
      render: (data) => (
        <span className="font-bold text-gray-800 text-sm leading-tight">
            {data.judul_pengajuan}
        </span>
      )
    },
    {
      fieldId: "nama_pemohon_lengkap",
      label: "PEMOHON",
      render: (data) => (
        <div className="flex flex-col gap-0.5">
             <div className="text-sm font-medium text-gray-700">
                 {data.nama_pemohon_lengkap}
             </div>
             {data.instansi_pemohon && (
                <span className="text-xs text-gray-500">
                    {data.instansi_pemohon}
                </span>
             )}
        </div>
      )
    },
    {
        fieldId: "jenis_pelayanan", 
        label: "LAYANAN TUJUAN",
        render: (data) => (
          <span className="text-sm text-gray-600">
              {data.jenis_pelayanan?.nama_standar || '-'}
          </span>
        )
    },
    {
      fieldId: "status_proses",
      label: "STATUS",
      render: (data) => <div>{formatStatus(data.status_proses)}</div>
    },
    {
      fieldId: "aksi",
      label: "AKSI",
      render: (data) => (
        <div className="flex items-center gap-2">
            <Button 
                onClick={(e) => { e.stopPropagation(); handleDetail(data); }}
                className="px-3.5 py-1.5 h-9 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border border-gray-300 transition-all shadow-sm flex items-center gap-1.5"
            >
                <FileText className="w-4 h-4" />
                Detail
            </Button>

             <Button 
                variant="ghost" 
                size="icon" 
                className="h-9 w-9 text-gray-400 hover:text-red-600 hover:bg-red-50"
                onClick={(e) => { e.stopPropagation(); handleDelete(data.id_form_pengajuan); }}
            >
                <Trash2 className="w-4 h-4" />
            </Button>
        </div>
      )
    },
  ];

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
                Pengajuan Masuk
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* JUDUL & DESKRIPSI */}
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">
            Daftar Pengajuan Masuk
        </h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            Berikut adalah daftar semua permohonan layanan masyarakat berdasarkan OPD dan tahun yang dipilih.
        </p>
      </div>

      {/* CARD UTAMA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="border border-gray-200 shadow-sm bg-white rounded-xl overflow-hidden">
            <CardContent className="p-6">
                
                {/* TOOLBAR: SEARCH & FILTER */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
                    
                    {/* Search Input */}
                    <div className="relative w-full sm:w-[280px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            type="text"
                            placeholder="Cari pengajuan..."
                            className="pl-10 h-10 w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-100 transition-all rounded-md"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {/* 
                    <div className="w-full sm:w-auto flex justify-end">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button 
                                    variant="outline" 
                                    className="h-10 px-4 min-w-[200px] justify-between bg-white border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md font-medium"
                                >
                                    <span className={`flex items-center gap-2 ${getStatusColorText(filterStatus)}`}>
                                       {filterStatus && (
                                          <div className={`w-2 h-2 rounded-full ${
                                            filterStatus === "Baru" ? "bg-blue-500" :
                                            filterStatus === "Diproses" ? "bg-amber-500" :
                                            filterStatus === "Selesai" ? "bg-emerald-500" :
                                            filterStatus === "Ditolak" ? "bg-red-500" : "bg-gray-500"
                                          }`} />
                                       )}
                                       {getFilterLabel(filterStatus)}
                                    </span>
                                    <ChevronDown className="w-4 h-4 ml-2 opacity-50" />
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
                                            <div className={`w-2.5 h-2.5 rounded-full ${
                                                filter.key === "Baru" ? "bg-blue-500" :
                                                filter.key === "Diproses" ? "bg-amber-500" :
                                                filter.key === "Selesai" ? "bg-emerald-500" :
                                                filter.key === "Ditolak" ? "bg-red-500" :
                                                "bg-gray-400"
                                            }`} />
                                            
                                            <span className={`font-medium ${getStatusColorText(filter.key)}`}>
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
                     */}
                </div>

                {/* TABEL DATA */}
                <div className="rounded-lg border border-gray-100 overflow-hidden">
                    <Table<FormPengajuan>
                        data={currentItems}
                        columns={columns}
                        isLoading={isLoading}
                        emptyMessage={emptyMessage}
                        onRowClick={handleDetail}
                        
                        // Props Pagination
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