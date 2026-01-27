"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useLayananStore } from "@/types/layananStore";

// Ikon
import { Clock, CheckCircle, FileText, Search, House, XCircle, ChevronDown, } from "lucide-react";

// Komponen UI
import { Card, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";
import { AlertNotification } from "@/app/ui/Alert"; 
import { Table, type Columns } from "@/components/table/table";
import { FormPengajuan } from "@/types/layanan";
import { DateRange } from "react-day-picker";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/app/ui/dropdown-menu";

interface UserCookie {
  id: number;
  id_opd: number;
}

type JenisPelayananLite = {
  id_jenis_pelayanan: number;
  nama_standar: string;
  identifikasi_layanan?: string;
};

interface FormPengajuanInternal extends Omit<FormPengajuan, 'jenis_pelayanan' | 'tipe_layanan'> {
  jenis_pelayanan?: JenisPelayananLite | null;
  tipe_layanan?: string | null;
}
// --- HELPER STATUS LABEL ---
const formatStatus = (status: string | null) => {
  const label = status || "Baru";
  const baseClass = "px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-2 border ";

  switch (label) {
    case "Selesai":
      return <span className={baseClass + "bg-emerald-300 text-emerald-900 border-emerald-200"}><CheckCircle className="w-3.5 h-3.5" /> Disetujui</span>;
    case "Ditolak":
      return <span className={baseClass + "bg-red-300 text-red-900 border-red-200"}><XCircle className="w-3.5 h-3.5" /> Ditolak</span>;
    default: 
      // Default: Menunggu (Baru)
      return <span className={baseClass + "bg-amber-300 text-amber-900 border-amber-200"}><Clock className="w-3.5 h-3.5" /> Menunggu</span>;
  }
};

// --- HELPER TIPE LABEL (BADGE) ---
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

// =======================================================
// === MAIN COMPONENT ===
// =======================================================
export default function PengajuanInternalPage() {
  const { isTableVisible, selectedDate } = useLayananStore();
  
  const [dataPengajuan, setDataPengajuan] = useState<FormPengajuanInternal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  
  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  const currentIdOpd = getIdOpdFromCookie();
  
  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const [filterTipe, setFilterTipe] = useState<string | null>(null);

  const handleTipeChange = (tipe: string | null) => {
    setIsLoading(true);
    setFilterTipe(tipe);
    setCurrentPage(1);
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setIsLoading(true);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      setIsLoading(false);
    }, 500); 
  };

  // --- FETCH DATA (Hanya Status BARU) ---
  useEffect(() => {
    if (!currentIdOpd) {
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      
      if (!isTableVisible || !selectedDate) {
        setDataPengajuan([]);
        setIsLoading(false);
        return;
      }

      try {
        await new Promise((r) => setTimeout(r, 500));

        // 1. Ambil Surat Keluar
        const reqSent = axios.get<FormPengajuan[]>(
          `${apiUrl}/my-opd/pengajuan?id_opd_pengirim=${currentIdOpd}`,
          { withCredentials: true }
        );

        // 2. Ambil Surat Masuk
        const reqInbox = axios.get<FormPengajuan[]>(
          `${apiUrl}/my-opd/pengajuan?tujuan_opd=${currentIdOpd}`,
          { withCredentials: true }
        );

        const [resSent, resInbox] = await Promise.all([reqSent, reqInbox]);

        const allData = [...resSent.data, ...resInbox.data];
        const uniqueData = Array.from(new Map(allData.map(item => [item.id_form_pengajuan, item])).values());

        // [UBAH BAGIAN FILTER RANGE]
        const range = selectedDate as unknown as DateRange | undefined;
        
        // Validasi: Jika tanggal kosong, set data kosong
        if (!range || !range.from) {
             setDataPengajuan([]);
             setIsLoading(false);
             return;
        }

        // Siapkan batas awal & akhir
        const startDate = new Date(range.from);
        startDate.setHours(0, 0, 0, 0);

        const endDate = range.to ? new Date(range.to) : new Date(startDate);
        endDate.setHours(23, 59, 59, 999);

        const finalData = uniqueData
          .filter((item) => {
             const itemDate = new Date(item.created_at);
             
             // 1. Cek Tanggal (Rentang Start - End)
             const isDateMatch = itemDate >= startDate && itemDate <= endDate;

             // 2. Cek Status: Hanya "Baru" atau null
             const isStatusPending = item.status_proses === "Baru" || item.status_proses === null;

             return isDateMatch && isStatusPending;
          })
          
          .sort((a, b) => {
             // Sorting FIFO (First In First Out) -> Yang lama di atas
             return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          });

        setDataPengajuan(finalData as unknown as FormPengajuanInternal[]);

      } catch (err) { 
        console.error("Gagal mengambil data:", err);
        AlertNotification("Gagal Memuat Data", "Terjadi kesalahan koneksi.", "error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [apiUrl, isTableVisible, selectedDate, currentIdOpd]);

// --- FILTER LOCAL (Akurat untuk Internal & Eksternal) ---
  const filteredData = useMemo(() => {
    let result = dataPengajuan;
    
    // Filter Tipe
    if (filterTipe) {
      result = result.filter((item) => {
        const tipeData = item.tipe_layanan || "Internal"; 
        return tipeData === filterTipe;
      });
    }

    // Filter Search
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
  }, [dataPengajuan, searchQuery, filterTipe]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setIsLoading(true);
    setCurrentPage(page);
    setTimeout(() => {
      setIsLoading(false);
    }, 600);
  };
  
  useEffect(() => { setCurrentPage(1); }, [searchQuery]);

  const handleDetail = (item: FormPengajuan) => {
    router.push(`/opd/dashboard/pengajuan-internal/detail/${item.id_form_pengajuan}`);
  };

  // === DEFINISI KOLOM ===
  const columns: Columns<FormPengajuanInternal>[] = [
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
    {
      fieldId: "status_proses",
      label: "STATUS",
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
              handleDetail(data as unknown as FormPengajuan);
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

  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) {
      return `Tidak ditemukan pengajuan dengan kata kunci "${searchQuery}".`;
    }
    if (!isTableVisible) {
      return "Pilih Tanggal pada menu atas dan klik Aktifkan untuk melihat data.";
    }
    return "Tidak ada pengajuan baru yang perlu divalidasi.";
  }, [searchQuery, filteredData.length, isTableVisible]);

  return (
    <div className="p-2 min-h-screen w-full">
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
                Daftar Pengajuan
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-3">
          Layanan Antar Instansi
        </h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">
          Kelola surat masuk dan keluar dalam satu tempat.
        </p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card className="border border-gray-200 shadow-sm bg-white rounded-xl overflow-hidden">
          <CardContent className="p-6">
            
            {/* TOOLBAR: SEARCH (RAPID & COMPACT) */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
                {/* SEARCH INPUT: Dibatasi 300px agar tidak memanjang */}
                <div className="relative w-full sm:w-[300px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        type="text" placeholder="Cari judul pengajuan..."
                        className="pl-10 h-10 w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-100 transition-all rounded-md"
                        value={searchQuery} 
                        onChange={handleSearchChange}  
                        disabled={!isTableVisible}
                    />
                </div>

              {/* DROPDOWN TIPE LAYANAN */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" disabled={!isTableVisible} className="h-10 min-w-[150px] justify-between">
                    <span>{filterTipe || "Semua Tipe"}</span>
                    <ChevronDown className="w-4 h-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {/* Menggunakan fungsi yang baru kita buat di atas */}
                  <DropdownMenuItem onClick={() => handleTipeChange(null)}>Semua Tipe</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleTipeChange("Internal")}>Internal</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleTipeChange("Eksternal")}>Eksternal</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="rounded-lg border border-gray-100 overflow-hidden">
              <Table<FormPengajuanInternal>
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