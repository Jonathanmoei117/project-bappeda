"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useLayananStore } from "@/types/layananStore";

import { Clock, CheckCircle, FileText, Search, House, XCircle, ChevronDown, } from "lucide-react";

import { Card, CardContent, } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, } from "@/app/ui/dropdown-menu";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage, } from "@/app/ui/breadcrumb";
import { AlertNotification } from "@/app/ui/Alert"; 
import { Table, type Columns } from "@/components/table/table";
import { FormPengajuan } from "@/types/layanan";

interface UserCookie {
  id: number;
  id_opd: number;
}

type StatusFilter = "Baru" | "Selesai" | "Ditolak" | null;

// --- HELPER STATUS WARNA ---
const getStatusColor = (status: StatusFilter) => {
  switch (status) {
    case "Selesai": return "text-emerald-600";
    case "Ditolak": return "text-red-600";
    case "Baru": return "text-amber-600";
    default: return "text-gray-600";
  }
};

const getStatusDotColor = (status: StatusFilter) => {
  switch (status) {
    case "Selesai": return "bg-emerald-500";
    case "Ditolak": return "bg-red-500";
    case "Baru": return "bg-amber-500";
    default: return "bg-gray-400";
  }
};

const formatStatus = (status: string | null) => {
  const label = status || "Baru";
  // Style Badge Status
  const baseClass = "px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-2 border ";

  switch (label) {
    case "Selesai":
      return <span className={baseClass + "bg-emerald-300 text-emerald-900 border-emerald-200"}><CheckCircle className="w-3.5 h-3.5" /> Disetujui</span>;
    case "Ditolak":
      return <span className={baseClass + "bg-red-300 text-red-900 border-red-200"}><XCircle className="w-3.5 h-3.5" /> Ditolak</span>;
    default: 
      return <span className={baseClass + "bg-amber-300 text-amber-900 border-amber-200"}><Clock className="w-3.5 h-3.5" /> Menunggu</span>;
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
// === MAIN COMPONENT ===
// =======================================================
export default function PengajuanInternalPage() {
  // [UBAH 1] Gunakan selectedDate menggantikan selectedYear
  const { isTableVisible, selectedDate } = useLayananStore();
  
  const [dataPengajuan, setDataPengajuan] = useState<FormPengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  const currentIdOpd = getIdOpdFromCookie();
  
  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value;
  setSearchQuery(value);
  setIsLoading(true);
  if (searchTimeoutRef.current) {
    clearTimeout(searchTimeoutRef.current);
  }
  // 4. Set timer baru untuk matikan loading setelah 500ms
  searchTimeoutRef.current = setTimeout(() => {
    setIsLoading(false);
  }, 500); 
};

const handleFilterChange = (status: StatusFilter) => {
  setIsLoading(true);
  setFilterStatus(status);
  
  // Beri jeda agar loading terasa
  setTimeout(() => {
    setIsLoading(false);
  }, 600);
};

  // --- FETCH DATA (GABUNGAN) ---
  useEffect(() => {
    if (!currentIdOpd) {
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      
      // [UBAH 2] Validasi selectedDate
      if (!isTableVisible || !selectedDate) {
        setDataPengajuan([]);
        setIsLoading(false);
        return;
      }

      try {
        await new Promise((r) => setTimeout(r, 500));

        // 1. Ambil Surat Keluar
        const reqSent = axios.get<FormPengajuan[]>(
          `${apiUrl}/pengajuan?id_opd_pengirim=${currentIdOpd}`,
          { withCredentials: true }
        );

        // 2. Ambil Surat Masuk
        const reqInbox = axios.get<FormPengajuan[]>(
          `${apiUrl}/pengajuan?tujuan_opd=${currentIdOpd}`,
          { withCredentials: true }
        );

        const [resSent, resInbox] = await Promise.all([reqSent, reqInbox]);

        // Gabung & Filter
        const allData = [...resSent.data, ...resInbox.data];
        const uniqueData = Array.from(new Map(allData.map(item => [item.id_form_pengajuan, item])).values());

        // [UBAH 3] Filter berdasarkan Bulan dan Tahun dari selectedDate
        const targetDate = new Date(selectedDate);
        const targetYear = targetDate.getFullYear();
        const targetMonth = targetDate.getMonth(); // 0-11

        // LOGIKA ANTRIAN BANK (HYBRID SORTING) Tujuan: "Menunggu" (Baru) prioritas paling atas (FIFO), "Selesai/Ditolak" masuk arsip di bawah (LIFO).
        const finalData = uniqueData
          .filter((item) => {
             const itemDate = new Date(item.created_at);
             return (
               itemDate.getFullYear() === targetYear && 
               itemDate.getMonth() === targetMonth
             );
          })
          .sort((a, b) => {
             const statusA = a.status_proses || "Baru";
             const statusB = b.status_proses || "Baru";

             // 1. CEK STATUS: Apakah masuk antrian atau arsip?
             // Anggap "Selesai" dan "Ditolak" sebagai data Selesai (Done)
             const isDoneA = ["Selesai", "Ditolak"].includes(statusA);
             const isDoneB = ["Selesai", "Ditolak"].includes(statusB);

             // 2. PISAHKAN ZONA (Grouping)
             // Jika A masih Antri, dan B sudah Selesai -> A WAJIB DI ATAS (-1)
             if (!isDoneA && isDoneB) return -1;
             
             // Jika A sudah Selesai, dan B masih Antri -> B WAJIB DI ATAS (1)
             if (isDoneA && !isDoneB) return 1;

             // 3. ATUR URUTAN DI DALAM MASING-MASING ZONA
             if (!isDoneA && !isDoneB) {
               // [ZONA ANTRIAN - Status "Baru"] -> PAKAI LOGIKA FIFO
               // "Siapa datang duluan (Tanggal Lama), duduk di kursi paling depan."
               return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
             } else {
               // [ZONA ARSIP - Status "Selesai/Ditolak"] -> PAKAI LOGIKA LIFO
               // "Berkas yang baru saja selesai diproses, taruh di tumpukan paling atas arsip."
               return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
             }
          });

        setDataPengajuan(finalData);

      } catch (err) { 
        console.error("Gagal mengambil data:", err);
        AlertNotification("Gagal Memuat Data", "Terjadi kesalahan koneksi.", "error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [apiUrl, isTableVisible, selectedDate, currentIdOpd]); // [UBAH 4] Dependency array ke selectedDate

  // --- FILTER LOGIC ---
  const filteredData = useMemo(() => {
    let result = dataPengajuan;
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
  }, [dataPengajuan, filterStatus, searchQuery]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const handlePageChange = (page: number) => {
  // 1. Nyalakan loading spinner di tabel
  setIsLoading(true);
  
  // 2. Ubah state halaman saat ini
  setCurrentPage(page);

  // 3. Beri jeda sedikit (misal 600ms) agar animasi "Memuat data..." terlihat
  // Setelah itu baru matikan loading-nya
  setTimeout(() => {
    setIsLoading(false);
  }, 600);
};
  
  useEffect(() => { setCurrentPage(1); }, [searchQuery, filterStatus]);

  const handleDetail = (item: FormPengajuan) => {
    router.push(`/opd/dashboard/pengajuan-internal/detail/${item.id_form_pengajuan}`);
  };

  const filterOptions = [
    { key: null as StatusFilter, label: "Semua Status", count: dataPengajuan.length },
    { key: "Baru" as StatusFilter, label: "Menunggu", count: dataPengajuan.filter(item => (item.status_proses || "Baru") === "Baru").length },
    { key: "Selesai" as StatusFilter, label: "Disetujui", count: dataPengajuan.filter(item => item.status_proses === "Selesai").length },
    { key: "Ditolak" as StatusFilter, label: "Ditolak", count: dataPengajuan.filter(item => item.status_proses === "Ditolak").length },
  ];

  // === DEFINISI KOLOM ===
  const columns: Columns<FormPengajuan>[] = [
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
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
              <div className="relative w-full sm:w-[280px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text" placeholder="Cari pengajuan..."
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

            <div className="rounded-lg border border-gray-100 overflow-hidden">
              <Table<FormPengajuan>
                data={currentItems}
                totalDataCount={filteredData.length}
                columns={columns}
                isLoading={isLoading}
                // [UBAH 5] Pesan kosong disesuaikan
                emptyMessage={
                   isTableVisible 
                   ? "Belum ada data pengajuan." 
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