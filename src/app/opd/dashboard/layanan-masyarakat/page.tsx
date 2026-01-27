"use client";

// ==============================================================================
// 1. IMPORTS & DEPENDENCIES
// ==============================================================================
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";
import { Toaster } from "react-hot-toast";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { cn } from "@/lib/utils";

// Store & Types
import { useLayananStore } from "@/types/layananStore"; 
import { FormPemohon } from "@/types/layanan";

// Icons (Horizontal Style)
import { FileText, Search, House, File, Calendar as CalendarIcon } from "lucide-react";

// UI Components (Horizontal Style)
import { Card, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/ui/popover";
import { Calendar } from "@/app/ui/calendar";
import { AlertNotification } from "@/app/ui/Alert";
import { Table, type Columns } from "@/components/table/table";
import LayoutEffect from "@/app/LayoutEffect";

// ==============================================================================
// 2. HELPER FUNCTIONS & INTERFACES
// ==============================================================================
interface UserCookie { id: number; id_opd: number; }

const getIdOpdFromCookie = (): number | null => {
  const userInfoCookie = Cookies.get("user_info");
  if (!userInfoCookie) return null;
  try {
    const parsed = JSON.parse(userInfoCookie) as UserCookie;
    return parsed.id_opd || null;
  } catch { return null; }
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// ==============================================================================
// 3. MAIN COMPONENT
// ==============================================================================
export default function ValidasiPublikPage() {
  const router = useRouter();
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // --- STORE INTEGRATION ---
  const { 
    masyarakatDateFrom: dateFrom,       setMasyarakatDateFrom: setDateFrom,
    masyarakatDateTo: dateTo,           setMasyarakatDateTo: setDateTo,
    masyarakatCachedData: cachedData,   setMasyarakatCachedData: setCachedData
    // isMasyarakatTableActive diabaikan
  } = useLayananStore();

  // --- LOCAL STATE ---
  const [isCalendarFromOpen, setIsCalendarFromOpen] = useState(false);
  const [isCalendarToOpen, setIsCalendarToOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  // Batas Kalender
  const currentYear = new Date().getFullYear();
  const minDate = new Date(2000, 0, 1);
  const maxDate = new Date(currentYear + 5, 11, 31);
  
  const dataPengajuan = useMemo(() => (cachedData as FormPemohon[]) || [], [cachedData]);

  //(RESET SAAT MASUK MENU)
  useEffect(() => {
    // 1. Reset saat MASUK halaman (agar bersih di awal)
    setDateFrom(undefined);
    setDateTo(undefined);
    setCachedData([]); 

    // 2. Reset saat KELUAR halaman (Cleanup Function)
    // Ini yang bikin data PASTI hilang saat pindah menu, walau cuma sekali.
    return () => {
      setDateFrom(undefined);
      setDateTo(undefined);
      setCachedData([]);
    };
  }, [setDateFrom, setDateTo, setCachedData]);

  // ============================================================================
  // 4. HANDLERS (LOGIC)
  // ============================================================================
  
  const handleDateSelect = (type: 'from' | 'to', date: Date | undefined) => {
    // Reset data agar user tahu data baru akan dimuat
    setCachedData([]);

    if (type === 'from') {
      setDateFrom(date); setIsCalendarFromOpen(false);
      if (date && dateTo && date > dateTo) setDateTo(undefined); 
    } else {
      setDateTo(date); setIsCalendarToOpen(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value); setIsLoading(true);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => { setIsLoading(false); }, 500);
  };

  const handleDetail = (item: FormPemohon) => {
    router.push(`/opd/dashboard/layanan-masyarakat/detail/${item.id_form_pemohon}`);
  };

  // ============================================================================
  // 5. DATA FETCHING & FILTERING
  // ============================================================================

  useEffect(() => {
    const idOpd = getIdOpdFromCookie();
    // Fetch hanya jika tanggal lengkap
    if (!dateFrom || !dateTo || !idOpd) {
      if (dataPengajuan.length > 0) setCachedData([]);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get<{ data: FormPemohon[] }>(`${apiUrl}/form-pemohon/opd/${idOpd}`, { withCredentials: true });
        const allData = response.data.data || [];

        // 3. Filter Data by Date
        const startDate = new Date(dateFrom); startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(dateTo); endDate.setHours(23, 59, 59, 999);

        const dateFiltered = allData.filter((item) => {
          const itemDate = new Date(item.created_at);
          return itemDate >= startDate && itemDate <= endDate;
        });

        // 4. Filter Status (Hanya Menunggu & Baru)
        const sortedData = dateFiltered
          .filter((item) => ["Menunggu", "Menunggu Validasi", "Baru"].includes(item.status_validasi || "Menunggu"))
          .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

        setCachedData(sortedData);
      } catch (error) {
        console.error("Error Fetching:", error); setCachedData([]);
        AlertNotification("Gagal", "Gagal mengambil data permohonan.", "error");
      } finally { setIsLoading(false); }
    };

    fetchData();
  }, [dateFrom, dateTo, dataPengajuan.length, setCachedData]);

  const filteredData = useMemo(() => {
    let result = dataPengajuan;
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter((item) => item.nama_lengkap?.toLowerCase().includes(lowerQuery) || item.judul?.toLowerCase().includes(lowerQuery));
    }
    return result;
  }, [dataPengajuan, searchQuery]);

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  
  const handlePageChange = (page: number) => { setIsLoading(true); setCurrentPage(page); setTimeout(() => setIsLoading(false), 500); };
  useEffect(() => { setCurrentPage(1); }, [searchQuery]);

  // ============================================================================
  // 6. TABLE COLUMNS CONFIG
  // ============================================================================
  const columns: Columns<FormPemohon>[] = [
    {
      fieldId: "no", label: "NO",
      render: (_, __, ___, rowIndex) => (
        <div className="w-full text-left pl-2"><span className="font-normal text-black text-base">{(currentPage - 1) * itemsPerPage + (rowIndex || 0) + 1}</span></div>
      ),
    },
    {
      fieldId: "judul", label: "JUDUL PERMOHONAN",
      render: (data) => <div className="font-normal text-left text-base"><span className="text-black">{data.judul}</span></div>,
    },
    {
      fieldId: "id_jenis_pelayanan", label: "JENIS LAYANAN",
      render: (data) => (
        <div className="text-left font-normal text-base">
          <span className="text-base text-black">{data.jenis_pelayanan_detail?.nama_standar || `Layanan #${data.id_jenis_pelayanan}`}</span>
        </div>
      ),
    },
    {
      fieldId: "instansi", label: "INSTANSI TUJUAN",
      render: (data) => (
        <div className="text-left font-normal text-base">
          <span className="text-base text-black">{data.opd?.nama_opd || "-"}</span>
        </div>
      ),
    },
    {
      fieldId: "status_validasi", label: "STATUS",
      render: () => (
        <div className="flex justify-start w-full">
          <span className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold border bg-blue-100 text-blue-700 border-blue-200">
            <File className="w-3.5 h-3.5 mr-1.5" /> Menunggu
          </span>
        </div>
      ),
    },
    {
      fieldId: "aksi", label: "AKSI",
      render: (data) => (
        <div className="flex justify-start">
          <Button onClick={() => handleDetail(data)} className="px-3.5 py-1.5 h-9 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border border-gray-300 transition-all shadow-sm flex items-center gap-1.5" variant="outline" size="sm">
            <FileText className="w-3.5 h-3.5" /> Detail
          </Button>
        </div>
      ),
    },
  ];

  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) return `Tidak ditemukan pengajuan dengan kata kunci "${searchQuery}".`;
    if (!dateFrom || !dateTo) return "Silakan pilih Tanggal pada menu atas untuk melihat data.";
    return "Tidak ada pengajuan baru yang perlu divalidasi.";
  }, [searchQuery, filteredData.length, dateFrom, dateTo]);

  // ============================================================================
  // 7. RENDER COMPONENT
  // ============================================================================
  return (
    <div className="p-2 min-h-screen w-full">
      <Toaster position="top-center" />
      
      {/* HEADER: BREADCRUMB & DATE CONTROL */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200">
                <House className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">Layanan Masyarakat</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* DATE PICKER (TANPA TOMBOL AKTIFKAN) */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto bg-white p-1.5 rounded-lg border border-gray-200 shadow-sm">
            {/* Date Picker FROM */}
            <div className="w-full sm:w-[150px]">
                <Popover open={isCalendarFromOpen} onOpenChange={setIsCalendarFromOpen}>
                  <PopoverTrigger asChild>
                    <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal bg-gray-50 border-gray-200 h-9 hover:bg-white", !dateFrom && "text-muted-foreground")}>
                      <div className="flex items-center truncate"><CalendarIcon className="mr-2 h-3.5 w-3.5 text-gray-500" /> <span className="truncate text-sm">{dateFrom ? format(dateFrom, "dd/MM/yyyy") : "Dari"}</span></div>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar mode="single" selected={dateFrom} onSelect={(date) => handleDateSelect('from', date)} autoFocus locale={id} captionLayout="dropdown" startMonth={minDate} endMonth={maxDate} />
                  </PopoverContent>
                </Popover>
            </div>
            
            <span className="hidden sm:inline text-gray-300">-</span>
            
            {/* Date Picker TO */}
            <div className="w-full sm:w-[150px]">
                 <Popover open={isCalendarToOpen} onOpenChange={setIsCalendarToOpen}>
                  <PopoverTrigger asChild>
                    <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal bg-gray-50 border-gray-200 h-9 hover:bg-white", !dateTo && "text-muted-foreground")}>
                      <div className="flex items-center truncate"><CalendarIcon className="mr-2 h-3.5 w-3.5 text-gray-500" /> <span className="truncate text-sm">{dateTo ? format(dateTo, "dd/MM/yyyy") : "Sampai"}</span></div>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar mode="single" selected={dateTo} onSelect={(date) => handleDateSelect('to', date)} autoFocus locale={id} captionLayout="dropdown" startMonth={minDate} endMonth={maxDate} disabled={(date) => dateFrom ? date < dateFrom : false} />
                  </PopoverContent>
                </Popover>
            </div>
        </div>
      </div>
      
      {/* JUDUL HALAMAN */}
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Verifikasi Permohonan</h1>
        <p className="text-gray-500 max-w-2xl mx-auto text-lg">Daftar pengajuan baru dari masyarakat yang perlu segera validasi.</p>
      </div>

      {/* CARD UTAMA */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
            <div className="relative w-full sm:w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              {/* Input tidak didisable lagi */}
              <Input type="text" placeholder="Cari Pemohon / Judul..." className="pl-10 h-10 w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-100 transition-all rounded-md" value={searchQuery} onChange={handleSearchChange} />
            </div>
          </div>
          <LayoutEffect className="rounded-lg border border-gray-100 overflow-hidden" isInviewState={{ trueState: "opacity-100 scale-100 translate-y-0", falseState: "opacity-0 scale-95 translate-y-5" }}>
            <Table<FormPemohon> data={currentItems} totalDataCount={filteredData.length} columns={columns} isLoading={isLoading} emptyMessage={emptyMessage} currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} itemsPerPage={itemsPerPage} />
          </LayoutEffect>
        </CardContent>
      </Card>
    </motion.div>
    </div>
  );
}