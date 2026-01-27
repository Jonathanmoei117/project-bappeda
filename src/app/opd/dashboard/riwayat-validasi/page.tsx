"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useLayananStore } from "@/types/layananStore";
import { Clock, CheckCircle, FileText, Search, House, XCircle, ChevronDown, History } from "lucide-react";
import { Card } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/app/ui/dropdown-menu";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";
import { Table, type Columns } from "@/components/table/table";
import { FormPengajuan } from "@/types/layanan";
import { DateRange } from "react-day-picker";

// Definisikan tipe lite yang sama
type JenisPelayananLite = {
  id_jenis_pelayanan: number;
  nama_standar: string;
  identifikasi_layanan?: string;
};

interface RiwayatPengajuan extends Omit<FormPengajuan, 'jenis_pelayanan' | 'tipe_layanan'> {
  id?: number;
  jenis_pelayanan?: JenisPelayananLite | null; 
  tipe_layanan?: string | null;
}

interface UserCookie {
  id: number;
  id_opd: number;
}

type StatusFilter = "Baru" | "Selesai" | "Ditolak" | null;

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

const formatTipe = (tipe: string | null | undefined) => {
  // Jika tipe null, otomatis anggap "Internal"
  const label = tipe || "Internal"; 
  const baseClass = "px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center border ";

  if (label === "Internal") {
    return <span className={baseClass + "bg-blue-100 text-blue-900 border-blue-200"}>Internal</span>;
  }
  return <span className={baseClass + "bg-purple-100 text-purple-900 border-purple-200"}>Eksternal</span>;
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

export default function RiwayatValidasiPage() {
  const { isTableVisible, selectedDate } = useLayananStore();
  const [dataRiwayat, setDataRiwayat] = useState<RiwayatPengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5); 
  
  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
  const currentIdOpd = getIdOpdFromCookie();
  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const [filterTipe, setFilterTipe] = useState<string | null>(null);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setIsLoading(true);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => { setIsLoading(false); }, 500); 
  };

  const handleFilterChange = (status: StatusFilter) => {
    setIsLoading(true);
    setFilterStatus(status);
    setTimeout(() => { setIsLoading(false); }, 600);
  };

  useEffect(() => {
    if (!currentIdOpd) {
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      const range = selectedDate as DateRange | undefined;

      if (!isTableVisible || !range || !range.from) {
        setDataRiwayat([]);
        setIsLoading(false);
        return;
      }

      try {
        const [resSent, resInbox] = await Promise.all([
          axios.get<RiwayatPengajuan[]>(`${apiUrl}/my-opd/pengajuan?id_opd_pengirim=${currentIdOpd}`, { withCredentials: true }),
          axios.get<RiwayatPengajuan[]>(`${apiUrl}/my-opd/pengajuan?tujuan_opd=${currentIdOpd}`, { withCredentials: true })
        ]);

        const allData = [...(resSent.data || []), ...(resInbox.data || [])];
        const uniqueData = Array.from(new Map(allData.map(item => [item.id_form_pengajuan, item])).values());

        const startDate = new Date(range.from);
        startDate.setHours(0, 0, 0, 0);
        const endDate = range.to ? new Date(range.to) : new Date(startDate);
        endDate.setHours(23, 59, 59, 999);

        const filteredByDate = uniqueData.filter(item => {
           const itemDate = new Date(item.created_at);
           return itemDate >= startDate && itemDate <= endDate;
        });

        const sortedData = filteredByDate.sort((a, b) => {
            const statusA = a.status_proses || "Baru";
            const statusB = b.status_proses || "Baru";
            // 1. PRIORITAS STATUS: Yang "Baru" (Menunggu) tetap kita taruh paling atas
            if (statusA === "Baru" && statusB !== "Baru") return -1;
            if (statusA !== "Baru" && statusB === "Baru") return 1;
            // 2. LOGIKA FIFO (First In, First Out)
            const timeA = new Date(a.created_at).getTime();
            const timeB = new Date(b.created_at).getTime();
            return timeA - timeB; 
        });

        setDataRiwayat(sortedData);
      } catch (err) { 
        console.error("Gagal memuat data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [apiUrl, currentIdOpd, isTableVisible, selectedDate]);

const filteredData = useMemo(() => {
    let result = dataRiwayat;
    
    // 1. Filter Status
    if (filterStatus) {
      result = result.filter((item) => (item.status_proses || "Baru") === filterStatus);
    }
    
    // 2. Filter Tipe (Diperbaiki agar Internal yang null tetap muncul)
    if (filterTipe) {
      result = result.filter((item) => {
        const tipeData = item.tipe_layanan || "Internal";
        return tipeData === filterTipe;
      });
    }

    // 3. Filter Search
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.judul_pengajuan?.toLowerCase().includes(lowerQuery) ||
        item.nama_pemohon_lengkap?.toLowerCase().includes(lowerQuery) ||
        item.instansi_pemohon?.toLowerCase().includes(lowerQuery)
      );
    }
    return result;
  }, [dataRiwayat, filterStatus, searchQuery, filterTipe]);

  const currentItems = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setIsLoading(true);
    setCurrentPage(page);
    setTimeout(() => { setIsLoading(false); }, 600);
  };
  
  useEffect(() => { setCurrentPage(1); }, [searchQuery, filterStatus]);

  const columns: Columns<RiwayatPengajuan>[] = [
  { fieldId: "no", label: "NO", render: (_, __, ___, rowIndex) => <div className="pl-2">{(currentPage - 1) * itemsPerPage + (rowIndex || 0) + 1}</div> },
  { fieldId: "judul_pengajuan", label: "JUDUL KEGIATAN", render: (data) => <span className="text-base">{data.judul_pengajuan}</span> },
  { fieldId: "instansi_pemohon", label: "INSTANSI / OPD PEMOHON", render: (data) => <span className="text-base">{data.instansi_pemohon || data.nama_pemohon_lengkap}</span> },
  
  // [TAMBAH KOLOM TIPE DI SINI]
  {
    fieldId: "tipe_layanan",
    label: "TIPE",
    render: (data) => (
      <div className="flex justify-start items-center">
        {formatTipe(data.tipe_layanan)}
      </div>
    ),
  },
  
  { fieldId: "status_proses", label: "STATUS TERKINI", render: (data) => formatStatus(data.status_proses) },
  { fieldId: "aksi", label: "AKSI", render: (data) => (
      <Button onClick={() => router.push(`/opd/dashboard/riwayat-validasi/detail/${data.id_form_pengajuan}`)} className="h-9 px-3.5 bg-gray-100 text-gray-700 border" variant="outline">
        <FileText className="w-4 h-4 mr-1.5" /> Detail
      </Button>
    )
  },
];

  const filterOptions = [
    { key: null, label: "Semua Data", count: dataRiwayat.length },
    { key: "Baru", label: "Menunggu", count: dataRiwayat.filter(item => (item.status_proses || "Baru") === "Baru").length },
    { key: "Selesai", label: "Disetujui", count: dataRiwayat.filter(item => item.status_proses === "Selesai").length },
    { key: "Ditolak", label: "Ditolak", count: dataRiwayat.filter(item => item.status_proses === "Ditolak").length },
  ];

  return (
    <div className="p-2 min-h-screen w-full">
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2"><House className="w-5 h-5" /> Dashboard</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage className="font-semibold text-gray-900">Riwayat & Validasi</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="text-center mb-8"><h1 className="text-3xl font-bold flex items-center justify-center gap-3"><History className="text-blue-600" /> Riwayat & Validasi</h1>
              <p className="text-gray-500 text-lg max-w-2xl mx-auto">
          Daftar semua pengajuan (Masuk, Keluar, Menunggu, & Selesai).
        </p></div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="p-6 bg-white rounded-xl shadow-sm border">
          {/* TOOLBAR: SEARCH & FILTERS */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
            {/* Search Input */}
            <div className="relative w-full sm:w-[280px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Cari..." 
                className="pl-10 h-10 w-full" 
                value={searchQuery} 
                onChange={handleSearchChange} 
                disabled={!isTableVisible} 
              />
            </div>

            {/* Container untuk Dropdown-Dropdown */}
            <div className="flex gap-2 w-full sm:w-auto">
              {/* 1. Dropdown Tipe (Internal/Eksternal) */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" disabled={!isTableVisible} className="h-10 min-w-[150px] justify-between">
                    <span>{filterTipe || "Semua Tipe"}</span>
                    <ChevronDown className="w-4 h-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => { setIsLoading(true); setFilterTipe(null); setTimeout(()=>setIsLoading(false),500); }}>Semua Tipe</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { setIsLoading(true); setFilterTipe("Internal"); setTimeout(()=>setIsLoading(false),500); }}>Internal</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { setIsLoading(true); setFilterTipe("Eksternal"); setTimeout(()=>setIsLoading(false),500); }}>Eksternal</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* 2. Dropdown Status */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" disabled={!isTableVisible} className="h-10 min-w-[180px] justify-between">
                    <span className={`flex items-center gap-2 ${getStatusColor(filterStatus)}`}>
                      {filterStatus && <div className={`w-2 h-2 rounded-full ${getStatusDotColor(filterStatus)}`} />}
                      {filterStatus === "Baru" ? "Menunggu" : (filterStatus || "Semua Status")}
                    </span>
                    <ChevronDown className="w-4 h-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {filterOptions.map((f) => (
                    <DropdownMenuItem key={f.label} onClick={() => handleFilterChange(f.key as StatusFilter)} className="flex justify-between py-2.5">
                      <span className={getStatusColor(f.key as string)}>{f.label}</span>
                      <span className="text-xs bg-gray-100 px-2 rounded-full">{f.count}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div> {/* <-- Penutup div.flex.gap-2 */}
          </div>
          <Table<RiwayatPengajuan> data={currentItems} totalDataCount={filteredData.length} columns={columns} isLoading={isLoading} emptyMessage={isTableVisible ? "Belum ada data." : "Klik Aktifkan di atas."} currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} itemsPerPage={itemsPerPage} />
        </Card>
      </motion.div>
    </div>
  );
}