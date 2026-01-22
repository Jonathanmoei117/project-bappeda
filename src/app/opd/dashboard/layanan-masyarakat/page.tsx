"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { Table, Columns } from "@/components/table/table";
import { useLayananStore } from "@/types/layananStore";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { cn } from "@/lib/utils"; 

// UI Components
import {
  Card,
  CardHeader,
  CardContent,
} from "@/app/ui/card";
import { 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  House, 
  ChevronDown, 
  ChevronUp,
  Calendar as CalendarIcon,
  SquareCheck,
  Search, // Icon Search
} from "lucide-react";

import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";
import { Input } from "@/app/ui/input"; 
import { Button } from "@/app/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/ui/popover";
import { Calendar } from "@/app/ui/calendar"; 
import { AlertNotification } from "@/app/ui/Alert";
import { FormPemohon } from "@/types/layanan"; 

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// --- TIPE DATA ---


type FilterStatus = "all" | "Menunggu Validasi" | "Ditolak" | "Disetujui";

const getFilterLabel = (filterKey: FilterStatus): string => {
  switch (filterKey) {
    case "Menunggu Validasi": return "Menunggu Validasi";
    case "Ditolak": return "Ditolak";
    case "Disetujui": return "Disetujui";
    default: return "Semua Status";
  }
};

const getStatusColor = (filterKey: FilterStatus): string => {
  switch (filterKey) {
    case "Menunggu Validasi": return "text-yellow-600";
    case "Ditolak": return "text-red-600";
    case "Disetujui": return "text-green-600";
    default: return "text-gray-600";
  }
};

const getStatusDotColor = (filterKey: string) => {
    switch (filterKey) {
      case "Menunggu Validasi": return "bg-yellow-500";
      case "Ditolak": return "bg-red-500";
      case "Disetujui": return "bg-green-500";
      default: return "bg-gray-400";
    }
};

export default function LayananMasyarakatPage() {
  const router = useRouter();

  // --- STATE ---
  const [dataPermohonan, setDataPermohonan] = useState<FormPemohon[]>([]);
  const [filteredData, setFilteredData] = useState<FormPemohon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  // Date Picker State
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [isCalendarFromOpen, setIsCalendarFromOpen] = useState(false);
  const [isCalendarToOpen, setIsCalendarToOpen] = useState(false);

  // Store
  const { 
    selectedOpd, 
    selectedDate, 
    setSelectedDate, 
    isTableVisible, 
    setIsTableVisible 
  } = useLayananStore();

  const currentYear = new Date().getFullYear();
  const minDate = new Date(2000, 0, 1);
  const maxDate = new Date(currentYear + 5, 11, 31);

  useEffect(() => {
    // Reset Store saat komponen di-mount
    setIsTableVisible(false);
    setSelectedDate(undefined);
    setDateFrom(undefined);
    setDateTo(undefined);

    // Cleanup saat komponen di-unmount (pindah halaman lain)
    return () => {
      setIsTableVisible(false);
      setSelectedDate(undefined);
    };
  }, [setIsTableVisible, setSelectedDate]);

  // --- HELPER PENTING: Deteksi ID OPD ---
  // Mengambil ID dari Store (jika dipilih) ATAU dari Cookie (jika login user)
  const getOpdId = useCallback(() => {
    // 1. Cek Store
    if (selectedOpd?.id_opd) return selectedOpd.id_opd;

    // 2. Cek Cookie
    const cookie = Cookies.get("user_info");
    if (cookie) {
      try {
        const user = JSON.parse(cookie);
        return user.id_opd;
      } catch {
        return null;
      }
    }
    return null;
  }, [selectedOpd]);

  // 1. Fetch Data
  useEffect(() => {
    async function fetchData() {
      // Gunakan helper untuk mendapatkan ID
      const opdId = getOpdId();

      // Validasi Syarat Fetch
      if (!isTableVisible || !opdId || !selectedDate?.from) {
        setDataPermohonan([]);
        if (!isTableVisible) setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(
          `${apiUrl}/form-pemohon/opd/${opdId}`,
          { credentials: "include" }
        );

        if (!response.ok) throw new Error("Gagal mengambil data");
        const result = await response.json();
        const rawData: FormPemohon[] = Array.isArray(result) ? result : (result.data || []);

        // Filter Logic (Range Date)
        const startDate = new Date(selectedDate.from!);
        const endDate = selectedDate.to ? new Date(selectedDate.to) : new Date(selectedDate.from!);
        
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);

        const filtered = rawData
          .filter((item) => { 
            const itemDate = new Date(item.created_at);
            return itemDate >= startDate && itemDate <= endDate;
          })
          .sort((a, b) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );

        setDataPermohonan(filtered);
      } catch (error) {
        console.error("Fetch error:", error);
        setDataPermohonan([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, [isTableVisible, selectedOpd, selectedDate, getOpdId]); // Dependency tetap

  // 2. Client Side Filtering
  useEffect(() => {
    let result = dataPermohonan;

    if (searchQuery) {
      result = result.filter(item =>
        item.nama_lengkap.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.judul.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (activeFilter !== "all") {
      result = result.filter(item => item.status_validasi === activeFilter);
    }

    setFilteredData(result);
  }, [dataPermohonan, searchQuery, activeFilter]);

  // --- HANDLERS ---
  const handleDateSelect = (type: 'from' | 'to', date: Date | undefined) => {
    if (isTableVisible) {
      setIsTableVisible(false);
    }

    if (type === 'from') {
      setDateFrom(date);
      setIsCalendarFromOpen(false);
      if (date && dateTo && date > dateTo) {
        setDateTo(undefined);
      }
    } else {
      setDateTo(date);
      setIsCalendarToOpen(false);
    }
  };

  const handleAktivasiClick = () => {
    const validOpdId = getOpdId();

    if (!validOpdId) {
        AlertNotification("Peringatan", "OPD tidak terdeteksi. Silakan login ulang.", "warning");
        return;
    }
    if (!dateFrom) {
       AlertNotification("Peringatan", "Pilih tanggal awal terlebih dahulu.", "warning");
       return;
    }

    const newVisibility = !isTableVisible;
    setIsTableVisible(newVisibility);

    if (newVisibility) {
      setSelectedDate({ 
        from: dateFrom, 
        to: dateTo || dateFrom 
      });
      
      const fromStr = format(dateFrom, "dd MMMM yyyy", { locale: id });
      const toStr = (dateTo || dateFrom) ? format((dateTo || dateFrom)!, "dd MMMM yyyy", { locale: id }) : "";
      const displayDate = fromStr === toStr ? fromStr : `${fromStr} - ${toStr}`;

      AlertNotification(
        "Berhasil!",
        `Data permohonan periode ${displayDate} berhasil diaktifkan.`,
        "success",
        2000,
        false
      );
    } else {
      AlertNotification(
        "Tabel Dinonaktifkan",
        "Tampilan data permohonan telah dinonaktifkan.",
        "info",
        2000,
        false
      );
    }
  };

  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeFilter]);

  // Columns Definition
  const columns: Columns<FormPemohon>[] = [
    {
      fieldId: "no",
      label: "No",
      className: 'w-16',
      cellClassName: 'w-16 whitespace-nowrap',
      render: (_, __, ___, rowIndex) => (
        <span className="font-medium text-lg text-gray-700">
          {(rowIndex ?? 0) + 1 + (currentPage - 1) * itemsPerPage}
        </span>
      ),
    },
    { 
      fieldId: "nama_lengkap", 
      label: "Pemohon",
      render: (item) => (
        <span className="font-medium text-gray-800">{item.nama_lengkap}</span>
      )
    },
    { 
        fieldId: "judul", 
        label: "Judul Pengajuan",
        render: (item) => <span className="text-sm text-gray-600">{item.judul}</span> 
    },
    {
      fieldId: "status_validasi",
      label: "Status",
      render: (item) => {
        const status = item.status_validasi || "Menunggu Validasi";
        let color, icon;

        if (status === "Disetujui") {
          color = "bg-green-100 text-green-700 border border-green-200";
          icon = <CheckCircle className="w-4 h-4 mr-1.5" />;
        } else if (status === "Ditolak") {
          color = "bg-red-100 text-red-700 border border-red-200";
          icon = <XCircle className="w-4 h-4 mr-1.5" />;
        } else {
          color = "bg-yellow-100 text-yellow-700 border border-yellow-200";
          icon = <Clock className="w-4 h-4 mr-1.5" />;
        }
        return (
          <span
            className={`inline-flex items-center px-4 py-2 rounded-md text-xs font-semibold ${color} gap-2 min-w-[120px] justify-center`}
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
      render: (item) => (
        <div className="flex items-center justify-center">
          <Button
            onClick={() =>
              router.push(
                `/opd/dashboard/layanan-masyarakat/detail/${item.id_form_pemohon}`
              )
            }
            className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border transition-all shadow-sm flex items-center gap-1"
          >
            <FileText className="w-4 h-4" />
            Detail
          </Button>
        </div>
      ),
    },
  ];

  const filterOptions = [
    { key: "all" as FilterStatus, label: "Semua Status", count: dataPermohonan.length },
    { key: "Menunggu Validasi" as FilterStatus, label: "Menunggu Validasi", count: dataPermohonan.filter(item => (item.status_validasi || "Menunggu Validasi") === "Menunggu Validasi").length },
    { key: "Ditolak" as FilterStatus, label: "Ditolak", count: dataPermohonan.filter(item => item.status_validasi === "Ditolak").length },
    { key: "Disetujui" as FilterStatus, label: "Disetujui", count: dataPermohonan.filter(item => item.status_validasi === "Disetujui").length },
  ];

  const emptyMessage = useMemo(() => {
    if (searchQuery || activeFilter !== "all") {
        return `Tidak ditemukan permohonan dengan filter yang dipilih`;
    }
    if (!isTableVisible) {
        return "Pilih tanggal tahun bulan lalu aktifkan tabel untuk melihat data.";
    }
    return "Tidak ada permohonan masuk.";
  }, [searchQuery, activeFilter, isTableVisible]);

  return (
    <div className="p-2 min-h-screen w-full">
      {/* BREADCRUMB */}
      <div className="mb-8 mt-2 px-1 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        
        {/* Left: Breadcrumb */}
        <Breadcrumb className="flex-shrink-0">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/pemda/dashboard"
                className="flex items-center gap-2 text-gray-700 hover:text-black transition-colors duration-200"
              >
                <House className="w-5 h-5" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Layanan Masyarakat
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Right: Date Filter & Action Button (CARD) */}
        <Card className="rounded-lg shadow-sm border border-gray-200 bg-white w-full xl:w-auto">
          <CardContent className="p-2 flex flex-col sm:flex-row items-center gap-3">
              
              {/* Date Picker FROM */}
              <div className="w-full sm:w-[160px]">
                <Popover open={isCalendarFromOpen} onOpenChange={setIsCalendarFromOpen}>
                  <PopoverTrigger asChild>
                    <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal bg-gray-50 border-gray-300 h-[38px] hover:bg-white group", !dateFrom && "text-muted-foreground")}>
                      <div className="flex items-center truncate">
                        <CalendarIcon className={`mr-2 h-4 w-4 flex-shrink-0 transition-colors group-hover:text-blue-600 ${isCalendarFromOpen ? "text-blue-600" : "text-gray-500"}`} /> 
                        <span className="truncate">{dateFrom ? format(dateFrom, "dd/MM/yyyy") : "Dari"}</span>
                      </div>
                      <ChevronUp className={`h-4 w-4 opacity-50 transition-transform duration-200 flex-shrink-0 ${isCalendarFromOpen ? "rotate-180" : ""}`} />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar 
                      mode="single"
                      selected={dateFrom}
                      onSelect={(date) => handleDateSelect('from', date)}
                      autoFocus
                      locale={id} 
                      captionLayout="dropdown" 
                      startMonth={minDate}
                      endMonth={maxDate}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <span className="hidden sm:inline text-gray-400 font-medium">-</span>

              {/* Date Picker TO */}
              <div className="w-full sm:w-[160px]">
                 <Popover open={isCalendarToOpen} onOpenChange={setIsCalendarToOpen}>
                  <PopoverTrigger asChild>
                    <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal bg-gray-50 border-gray-300 h-[38px] hover:bg-white group", !dateTo && "text-muted-foreground")}>
                      <div className="flex items-center truncate">
                        <CalendarIcon className={`mr-2 h-4 w-4 flex-shrink-0 transition-colors group-hover:text-blue-600 ${isCalendarToOpen ? "text-blue-600" : "text-gray-500"}`} /> 
                        <span className="truncate">{dateTo ? format(dateTo, "dd/MM/yyyy") : "Sampai"}</span>
                      </div>
                      <ChevronUp className={`h-4 w-4 opacity-50 transition-transform duration-200 flex-shrink-0 ${isCalendarToOpen ? "rotate-180" : ""}`} />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar 
                      mode="single"
                      selected={dateTo}
                      onSelect={(date) => handleDateSelect('to', date)}
                      autoFocus
                      locale={id} 
                      captionLayout="dropdown" 
                      startMonth={minDate}
                      endMonth={maxDate}
                      disabled={(date) => dateFrom ? date < dateFrom : false}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Action Button */}
              <Button
                variant="outline" 
                size="sm"
                onClick={handleAktivasiClick}
                disabled={!dateFrom}
                className={`w-full sm:w-auto h-[38px] px-4 transition-all duration-200 shadow-sm font-medium border ${
                  isTableVisible
                    ? "bg-green-100 border-green-500 text-green-700 hover:bg-green-200"
                    : "bg-white text-gray-700 hover:bg-gray-50 border-gray-300"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <SquareCheck className={`w-4 h-4 mr-2 ${isTableVisible ? "text-green-700" : "text-gray-500"}`} />
                {isTableVisible ? "Nonaktifkan" : "Aktifkan"}
              </Button>

          </CardContent>
        </Card>
      </div>

      {/* HEADER PAGE */}
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">
          Permohonan Masuk
        </h1>
        <p className="text-gray-500 max-w-2xl mx-auto text-lg">
          Daftar pengajuan baru dari masyarakat yang perlu ditindaklanjuti.
        </p>
      </div>

      {/* CARD CONTENT */}
      <div className="space-y-4">
        <Card className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 w-full">
              {/* SEARCH */}
              <div className="relative w-full sm:w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Cari Pemohon / Judul..."
                  className="pl-10 h-10 w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-100 transition-all rounded-md"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  disabled={!isTableVisible}
                />
              </div>

              {/* FILTER */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      disabled={!isTableVisible}
                      className="flex items-center gap-2 px-6 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-100 hover:text-gray-800 transition-all min-w-[180px] justify-between"
                    >
                      <span className={`font-medium ${getStatusColor(activeFilter)}`}>
                        {getFilterLabel(activeFilter)}
                      </span>
                      <ChevronDown className="w-4 h-4 text-gray-500" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64" align="end">
                    {filterOptions.map((filter) => (
                      <DropdownMenuItem
                        key={filter.key}
                        onClick={() => setActiveFilter(filter.key)}
                        className={`flex items-center justify-between py-3 px-4 cursor-pointer transition-colors ${activeFilter === filter.key
                          ? "bg-gray-100 border-l-4 border-l-gray-400"
                          : "hover:bg-gray-50"
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${getStatusDotColor(filter.key)}`} />
                          <span className={`font-medium ${getStatusColor(filter.key)}`}>
                            {filter.label}
                          </span>
                        </div>
                        <span className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded-full font-medium">
                          {filter.count}
                        </span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <Table
              data={currentItems}
              columns={columns}
              isLoading={isLoading}
              emptyMessage={emptyMessage}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              itemsPerPage={itemsPerPage}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}