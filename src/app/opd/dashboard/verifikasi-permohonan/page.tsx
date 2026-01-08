"use client";
import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";
import { Toaster } from "react-hot-toast";
import { useLayananStore } from "@/types/layananStore";

// Icons
import {
  FileText,
  Search,
  House,
  File, 
} from "lucide-react";

// UI Components
import { Card, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/app/ui/breadcrumb";
import { Table, type Columns } from "@/components/table/table";
import { AlertNotification } from "@/app/ui/Alert";
import { motion } from "framer-motion";

import { DateRange } from "react-day-picker";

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
  } catch {
    return null;
  }
};

export default function ValidasiPublikPage() {
  const router = useRouter();

  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  
  // [UBAH 1] Gunakan selectedDate menggantikan selectedYear
  const { isTableVisible, selectedDate } = useLayananStore();
  
  const [dataPengajuan, setDataPengajuan] = useState<FormPemohon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // State Search
  const [searchQuery, setSearchQuery] = useState("");
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setIsLoading(true); // Nyalakan loading saat mengetik

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Berhenti loading setelah 500ms berhenti mengetik
    searchTimeoutRef.current = setTimeout(() => {
      setIsLoading(false);
    }, 500);
  };

// --- FETCH DATA (PERBAIKAN ERROR 500) ---
  useEffect(() => {
    const fetchData = async () => {
      // 1. Ambil ID & Pastikan tipe Number
      const rawId = getIdOpdFromCookie();
      const idOpd = Number(rawId); // Paksa jadi number

      // 2. VALIDASI KETAT
      // Cek apakah ID valid? (Tidak null, tidak NaN, dan tidak 0)
      const isIdValid = rawId && !isNaN(idOpd) && idOpd > 0;
      
      // Cek syarat filter UI
      const isFilterReady = isTableVisible && selectedDate;

      if (!isIdValid || !isFilterReady) {
        // Jangan spam log warning, cukup diam saja kalau belum siap
        setDataPengajuan([]);
        setIsLoading(false);
        return;
      }

      // 3. Hanya nyalakan loading jika semua syarat sudah OK
      setIsLoading(true);

      try {
        await new Promise((resolve) => setTimeout(resolve, 500));

        // Debug URL untuk memastikan format benar (misal: .../opd/5)
        // console.log(`Fetching URL: ${apiUrl}/form-pemohon/opd/${idOpd}`);

        const response = await axios.get<{ data: FormPemohon[] }>(
          `${apiUrl}/form-pemohon/opd/${idOpd}`,
          { withCredentials: true }
        );
        
        const allData = response.data.data || [];

        // 4. Filter Data (Logic Filter Tetap Sama)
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

        const dateFiltered = allData.filter((item) => {
          const itemDate = new Date(item.created_at);
          return itemDate >= startDate && itemDate <= endDate;
        });

        // Ambil status Menunggu / Baru / Menunggu Validasi
        const statusFiltered = dateFiltered.filter((item) => {
          const status = item.status_validasi || "Menunggu";
          return (
            status === "Menunggu" ||
            status === "Menunggu Validasi" ||
            status === "Baru"
          );
        });
        // URUTAN KERJA: Prioritaskan Data Menunggu (Antrian Bank)
        const sortedData = statusFiltered.sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
        setDataPengajuan(sortedData);

      } catch (error) {
        const err = error as { response?: { status: number } };

        console.error("Error Fetching:", err);
        
        // Handling Error 500 supaya tidak bikin panik user
        if (err.response?.status === 500) {
             AlertNotification(
               "Server Error", 
               "Terjadi gangguan pada server saat mengambil data.", 
               "error"
             );
        } else if (err.response?.status !== 404) {
             AlertNotification(
               "Gagal", 
               "Gagal mengambil data permohonan.", 
               "error"
             );
        }
        setDataPengajuan([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [apiUrl, isTableVisible, selectedDate]);

  // --- FILTER SEARCH ---
  const filteredData = useMemo(() => {
    let result = dataPengajuan;
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.nama_lengkap?.toLowerCase().includes(lowerQuery) ||
          item.judul?.toLowerCase().includes(lowerQuery)
      );
    }
    return result;
  }, [dataPengajuan, searchQuery]);

  // --- PAGINATION LOGIC ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  
  const handlePageChange = (page: number) => {
    setIsLoading(true);
    setCurrentPage(page);

    // Simulasi loading 500ms agar user tahu data sedang berganti
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  };
    
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // --- HANDLER ---
  const handleDetail = (item: FormPemohon) => {
    // Arahkan ke detail validasi
    router.push(`/opd/dashboard/verifikasi-permohonan/detail/${item.id}`);
  };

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
      render: (data) => (
        <div className="text-left">
        <span className="font-normal text-black text-base">
          {data.nama_lengkap}
        </span>
        </div>
      ),
    },
    {
      fieldId: "judul",
      label: "JUDUL PENGAJUAN",
      render: (data) => (
        <div className="font-normal text-left text-base">
          <span className="text-black">{data.judul}</span>
        </div>
      ),
    },
    {
      fieldId: "jenis_layanan",
      label: "LAYANAN TUJUAN",
      render: (data) => (
        <div className="text-left font-normal text-base">
          <span className="text-base text-black">
            {data.jenis_pelayanan_detail?.nama_standar ||
              `Layanan #${data.jenis_layanan}`}
          </span>
        </div>
      ),
    },
    {
      fieldId: "status_validasi",
      label: "STATUS",
      render: () => {
        // Render status statis "Baru"
        return (
          <div className="flex justify-start w-full">
            <span className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold border bg-blue-100 text-blue-700 border-blue-200">
              <File className="w-3.5 h-3.5 mr-1.5" /> Baru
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
      ),
    },
  ];

  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) {
      return `Tidak ditemukan pengajuan dengan kata kunci "${searchQuery}".`;
    }
    // [UBAH 5] Pesan jika tabel tidak aktif
    if (!isTableVisible) {
      return "Silakan pilih Tanggal pada menu atas, dan klik tombol Aktifkan untuk melihat data.";
    }
    return "Tidak ada pengajuan baru yang perlu divalidasi.";
  }, [searchQuery, filteredData.length, isTableVisible]);

  return (
    <div className="p-2 min-h-screen w-full">
      <Toaster position="top-center" />
      {/* BREADCRUMB */}
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/opd/dashboard"
                className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200"
              >
                <House className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Permohonan Masuk
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      
      {/* HEADER SECTION */}
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Permohonan Masuk</h1>
        <p className="text-gray-500 max-w-2xl mx-auto text-lg">
          Daftar pengajuan baru dari masyarakat yang perlu segera
          ditindaklanjuti.
        </p>
      </div>

      {/* CARD UTAMA */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white">
        <CardContent className="p-6">
          {/* TOOLBAR: SEARCH (Filter Dropdown Dihapus) */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
            {/* SEARCH INPUT */}
            <div className="relative w-full sm:w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Cari Pemohon / Judul..."
                className="pl-10 h-10 w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-100 transition-all rounded-md"
                value={searchQuery}
                onChange={handleSearchChange}
                disabled={!isTableVisible}
              />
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