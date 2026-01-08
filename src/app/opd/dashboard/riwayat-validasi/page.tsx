"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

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

interface UserCookie {
  id: number;
  id_opd: number;
}

// [UBAH] Hapus "Baru" dari sini karena Riwayat cuma buat yang sudah selesai
type StatusFilter = "Selesai" | "Ditolak" | null;

// --- HELPER STATUS WARNA ---
const getStatusColor = (status: string | null) => {
  switch (status) {
    case "Selesai": return "text-emerald-600";
    case "Ditolak": return "text-red-600";
    default: return "text-gray-600";
  }
};

const getStatusDotColor = (status: string | null) => {
  switch (status) {
    case "Selesai": return "bg-emerald-500";
    case "Ditolak": return "bg-red-500";
    default: return "bg-gray-400";
  }
};

const formatStatus = (status: string | null) => {
  const label = status || "-";
  const baseClass = "px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-2 border ";

  switch (label) {
    case "Selesai":
      return <span className={baseClass + "bg-emerald-300 text-emerald-900 border-emerald-200"}><CheckCircle className="w-3.5 h-3.5" /> Disetujui</span>;
    case "Ditolak":
      return <span className={baseClass + "bg-red-300 text-red-900 border-red-200"}><XCircle className="w-3.5 h-3.5" /> Ditolak</span>;
    // Status Baru tidak perlu di-handle khusus disini karena tidak akan tampil, tapi biarkan default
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
// === MAIN COMPONENT ===
// =======================================================
export default function RiwayatValidasiPage() {
  const [dataRiwayat, setDataRiwayat] = useState<FormPengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10); 
  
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
      try {
        await new Promise((r) => setTimeout(r, 500)); 

        // Ambil Surat Masuk
        const response = await axios.get<FormPengajuan[]>(
          `${apiUrl}/pengajuan?tujuan_opd=${currentIdOpd}`,
          { withCredentials: true }
        );

        const allInbox = response.data || [];

        // [UBAH DISINI] HANYA ambil Selesai atau Ditolak. 
        // Status "Baru" (Menunggu) TIDAK AKAN MASUK SINI.
        const historyData = allInbox.filter(item => 
          ["Selesai", "Ditolak"].includes(item.status_proses || "")
        );

        // SORTING: Yang paling baru di-update ada di atas (LIFO)
        const sortedData = historyData.sort((a, b) => {
            // (as any) untuk menghindari error TypeScript jika field belum terdefinisi di tipe
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const timeA = new Date((a as any).updated_at || a.created_at).getTime();
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const timeB = new Date((b as any).updated_at || b.created_at).getTime();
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
  }, [apiUrl, currentIdOpd]);

  // --- FILTER MEMO ---
  const filteredData = useMemo(() => {
    let result = dataRiwayat;
    
    // Filter by Dropdown Status
    if (filterStatus) {
      result = result.filter((item) => item.status_proses === filterStatus);
    }
    
    // Filter by Search Text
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

  // --- PAGINATION LOGIC ---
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
  const handleDetail = (item: FormPengajuan) => {
    // Arahkan ke halaman detail riwayat (yang READ ONLY / Tanpa tombol aksi)
    router.push(`/opd/dashboard/riwayat-validasi/${item.id_form_pengajuan}`);
  };

  // [UBAH DISINI] Hapus opsi "Menunggu" dari dropdown filter
  const filterOptions = [
    { key: null as StatusFilter, label: "Semua Riwayat", count: dataRiwayat.length },
    { key: "Selesai" as StatusFilter, label: "Disetujui", count: dataRiwayat.filter(item => item.status_proses === "Selesai").length },
    { key: "Ditolak" as StatusFilter, label: "Ditolak", count: dataRiwayat.filter(item => item.status_proses === "Ditolak").length },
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
      label: "STATUS AKHIR",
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
          Arsip pengajuan yang telah selesai diproses (Diterima atau Ditolak).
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
                />
              </div>

              <div className="w-full sm:w-auto flex justify-end">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="h-10 px-4 min-w-[200px] justify-between">
                        <span className={`flex items-center gap-2 ${getStatusColor(filterStatus)}`}>
                           {filterStatus && <div className={`w-2 h-2 rounded-full ${getStatusDotColor(filterStatus)}`} />}
                           {filterStatus || "Semua Riwayat"}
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
              <Table<FormPengajuan>
                data={currentItems}
                totalDataCount={filteredData.length}
                columns={columns}
                isLoading={isLoading}
                emptyMessage="Belum ada riwayat validasi yang ditemukan."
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