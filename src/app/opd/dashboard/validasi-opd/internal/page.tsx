"use client";

import { useEffect, useState } from "react";
import { Table, Columns } from "@/components/table/table";
import { CheckCircle, Clock, FileText, House, XCircle, Calendar as CalendarIcon } from "lucide-react";
import {
  Card,
  CardHeader,
  CardContent,
} from "@/app/ui/card";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Calendar } from "@/app/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/ui/popover";
import Link from "next/link";

import { useRouter } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/app/ui/breadcrumb";
import Search from "@/components/search/search";
import { FormPengajuan } from "@/types/layanan";
import Cookies from "js-cookie"; // Pastikan install: npm install js-cookie @types/js-cookie
import { AlertNotification } from "@/app/ui/Alert"; // Sesuaikan path import Alert Anda
import { Button } from "@/app/ui/button";

// --- 1. DEFINISI INTERFACE COOKIE ---
interface UserCookie {
  id: number;
  id_opd: number;
  IdOpd?: number; // Handle kemungkinan case sensitivity
  nama: string;
  role: string;
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function ValidasiInternalPage() {

  const [userOPDInfo, setUserOPDInfo] = useState<UserCookie | null>(null);

  const [pengajuanData, setPengajuanData] = useState<FormPengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const router = useRouter();

  // [TAMBAH] STATE TANGGAL
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [isCalendarFromOpen, setIsCalendarFromOpen] = useState(false);
  const [isCalendarToOpen, setIsCalendarToOpen] = useState(false);

  // [TAMBAH] HANDLER TANGGAL
  const handleDateSelect = (type: 'from' | 'to', date: Date | undefined) => {
    if (type === 'from') {
      setDateFrom(date); 
      setIsCalendarFromOpen(false); 
      if (date && dateTo && date > dateTo) setDateTo(undefined); 
    } else {
      setDateTo(date); 
      setIsCalendarToOpen(false); 
    }
  };

  // --- 2. USE EFFECT: CEK COOKIE SAAT MOUNT ---
  useEffect(() => {
    const userData = Cookies.get("user_info");

    if (!userData) {
      AlertNotification("Sesi Habis", "Silakan login kembali.", "error", 2000);
      router.push("/auth/login");
      return;
    }

    try {
      const parsed: UserCookie = JSON.parse(userData);
      setUserOPDInfo(parsed);
      // Data akan di-fetch otomatis oleh useEffect di bawah ketika userOPDInfo terisi
    } catch (err) {
      console.error("Gagal parse cookie:", err);
      setIsLoading(false);
    }
  }, [router]);

  // --- 3. FETCH DATA (DEPENDENCY: userOPDInfo) ---
  useEffect(() => {
    async function fetchPengajuan() {
      // Tunggu sampai userOPDInfo tersedia dari useEffect pertama
      if (!userOPDInfo) return;

      // Ambil ID OPD dari cookie (handle kedua kemungkinan format nama field)
      const idOpd = userOPDInfo.id_opd || userOPDInfo.IdOpd;

      if (!idOpd) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(
          `${apiUrl}/my-opd/pengajuan`, 
          { credentials: "include" }
        );

        // [FIX] Tambahkan pengecekan 404 ini agar tidak error merah
        if (response.status === 404) {
          setPengajuanData([]);
          return;
        }

        if (!response.ok) throw new Error("Gagal mengambil data pengajuan");

        const result = await response.json();
        const rawData: FormPengajuan[] = Array.isArray(result) ? result : (result.data || []);

        // Sorting: Terbaru paling atas
        const sortedData = rawData.sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );

        setPengajuanData(sortedData);
      } catch (error) {
        console.error("Fetch error:", error);
        setPengajuanData([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchPengajuan();
  }, [userOPDInfo]); // Re-run jika userOPDInfo berubah (saat login berhasil dideteksi)

  // --- 4. FILTER DATA ---
  const filteredData = pengajuanData.filter((item) => {
    // A. Pastikan User Info Ada
    if (!userOPDInfo) return false;
    const myOpdID = userOPDInfo.id_opd || userOPDInfo.IdOpd;

    // B. Filter INBOX (Hanya surat yang TUJUANNYA ke OPD saya)
    const isInbox = Number(item.id_opd) === Number(myOpdID);

    // C. Filter Tipe Internal
    const isInternal = 
      (item.tipe_layanan === "Internal") || 
      (item.kategori_lingkup === "INTERNAL");

    // D. Filter Status "Baru" (Belum divalidasi)
    const status = (item as any).status_proses || item.status_validasi; 
    const isNew = status === "Baru" || status === "Menunggu Validasi";

    // E. Filter Search
    const matchesSearch =
      item.judul_pengajuan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nama_pemohon.toLowerCase().includes(searchQuery.toLowerCase());

    // F. Filter Date Range (Kalender) - LOGIC INI SUDAH BENAR
    let matchesDate = true;
    if (dateFrom || dateTo) {
      // Konversi created_at dari backend ke object Date
      const itemDate = new Date(item.created_at);
      
      // Reset jam ke 00:00:00 agar perbandingan hari akurat
      const checkDate = new Date(itemDate.setHours(0,0,0,0));

      if (dateFrom) {
           const from = new Date(dateFrom);
           from.setHours(0,0,0,0);
           // Jika tanggal item lebih kecil dari Tanggal Mulai -> Sembunyikan
           if (checkDate < from) matchesDate = false;
      }
      if (dateTo && matchesDate) {
           const to = new Date(dateTo);
           to.setHours(0,0,0,0);
           // Jika tanggal item lebih besar dari Tanggal Selesai -> Sembunyikan
           if (checkDate > to) matchesDate = false;
      }
    }

    return isInbox && isInternal && isNew && matchesSearch && matchesDate;
  });

  // --- 5. PAGINATION ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, dateFrom, dateTo]);

  // --- 6. KOLOM TABEL ---
  const columns: Columns<FormPengajuan>[] = [
    {
      fieldId: "no",
      label: "No",
      className: 'w-16 text-center',
      cellClassName: 'w-16 text-center',
      render: (_, __, ___, rowIndex) => (
        <span className="font-medium text-gray-700">
          {(rowIndex ?? 0) + 1 + (currentPage - 1) * itemsPerPage}
        </span>
      ),
    },
    {
      fieldId: "judul_pengajuan",
      label: "Judul Pengajuan",
      render: (item) => (
        <div className="flex flex-col">
          <span className="font-semibold text-gray-900">{item.judul_pengajuan}</span>
        </div>
      )
    },
    { fieldId: "nama_pemohon", label: "Pemohon" },
     {
      fieldId: "status_validasi",
      label: "Status Validasi",
      render: (item) => {
        const status = item.status_validasi || "Menunggu Validasi";
        let color, icon;
        if (status === "Disetujui") {
          color = "bg-green-300 text-green-800";
          icon = <CheckCircle className="w-4 h-4 mr-1.5" />;
        } else if (status === "Ditolak") {
          color = "bg-red-300 text-red-800";
          icon = <XCircle className="w-4 h-4 mr-1.5" />;
        } else {
          color = "bg-yellow-300 text-yellow-800";
          icon = <Clock className="w-4 h-4 mr-1.5" />;
        }
        return (
          <span
            className={`inline-flex items-center px-4 py-2 rounded-md text-sm font-semibold ${color} gap-2 min-w-[120px] justify-center`}
          >
            {icon}
            {status}
          </span>
        );
      },
    },
    {
      fieldId: "aksi",
      label: "Aksi",
      className: "text-center",
      render: (item) => (
        <div className="flex items-center justify-center">
          <Link 
        href={`/opd/dashboard/validasi-opd/internal/detail/${item.id_form_pengajuan}`}
        passHref
      >
        <Button
          className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border transition-all shadow-sm flex items-center gap-1"
        >
          <FileText className="w-4 h-4" />
          Detail
        </Button>
      </Link>
        </div>
      ),
    },
  ];

  // --- 7. RENDER UI ---
  return (
    <div className="p-4 w-full">
      
      {/* HEADER ATAS: BREADCRUMB & DATE PICKER SEJAJAR */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 px-1">
        
        {/* 1. Breadcrumb (Kiri) */}
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black">
                <House className="w-5 h-5" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard/validasi-opd" className="text-lg text-gray-700 hover:text-black">
                Pengajuan
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">Internal</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* 2. Date Picker (Kanan) */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto bg-white p-1.5 rounded-lg border border-gray-200 shadow-sm">
            <div className="w-full sm:w-[150px]">
                <Popover open={isCalendarFromOpen} onOpenChange={setIsCalendarFromOpen}>
                  <PopoverTrigger asChild>
                    <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal bg-gray-50 border-gray-200 h-9 hover:bg-white", !dateFrom && "text-muted-foreground")}>
                      <div className="flex items-center truncate">
                        <CalendarIcon className="mr-2 h-3.5 w-3.5 text-gray-500" /> 
                        <span className="truncate text-sm">{dateFrom ? format(dateFrom, "dd/MM/yyyy") : "Dari"}</span>
                      </div>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar mode="single" selected={dateFrom} onSelect={(date) => handleDateSelect('from', date)} autoFocus locale={id} />
                  </PopoverContent>
                </Popover>
            </div>
            <span className="hidden sm:inline text-gray-300">-</span>
            <div className="w-full sm:w-[150px]">
                 <Popover open={isCalendarToOpen} onOpenChange={setIsCalendarToOpen}>
                  <PopoverTrigger asChild>
                    <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal bg-gray-50 border-gray-200 h-9 hover:bg-white", !dateTo && "text-muted-foreground")}>
                      <div className="flex items-center truncate">
                        <CalendarIcon className="mr-2 h-3.5 w-3.5 text-gray-500" /> 
                        <span className="truncate text-sm">{dateTo ? format(dateTo, "dd/MM/yyyy") : "Sampai"}</span>
                      </div>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar mode="single" selected={dateTo} onSelect={(date) => handleDateSelect('to', date)} autoFocus locale={id} disabled={(date) => dateFrom ? date < dateFrom : false} />
                  </PopoverContent>
                </Popover>
            </div>
        </div>

      </div>

      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Validasi Pengajuan Internal
        </h1>
        <p className="text-gray-600">
          Daftar permohonan layanan yang masuk dari internal instansi Anda. Segera lakukan validasi.
        </p>
      </div>

      <Card className="border-gray-200 shadow-sm bg-white">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="w-full sm:w-72">
              <Search
                placeholder="Cari judul atau pemohon..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Table
            data={currentItems}
            columns={columns}
            isLoading={isLoading}
            emptyMessage={
              searchQuery
                ? `Tidak ditemukan pengajuan dengan kata kunci "${searchQuery}"`
                : "Tidak ada pengajuan baru yang perlu divalidasi saat ini."
            }
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={itemsPerPage}
          />
        </CardContent>
      </Card>
    </div>
  );
}