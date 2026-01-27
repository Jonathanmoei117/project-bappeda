"use client";

import { useEffect, useState } from "react";
import { Table, Columns } from "@/components/table/table"; 
// [TAMBAH] CalendarIcon
import { FileText, House, CheckCircle, Clock, XCircle, ChevronDown, ExternalLink, Calendar as CalendarIcon } from "lucide-react";
import {
  Card,
  CardHeader,
  CardContent,
} from "@/app/ui/card";

// [TAMBAH] Library Date & UI
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Calendar } from "@/app/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/ui/popover";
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
import Cookies from "js-cookie";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/ui/dropdown-menu";
import { Button } from "@/app/ui/button";

interface UserCookie {
  id: number;
  id_opd: number;
  IdOpd?: number; 
  nama: string;
  role: string;
}

type FilterStatus = "all" | "Menunggu Validasi" | "Ditolak" | "Disetujui";

interface FilterOption {
  key: FilterStatus;
  label: string;
  count: number;
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function LaporanEksternalPage() {
  
  const [userInfo, setUserInfo] = useState<UserCookie | null>(null);
  const [pengajuanData, setPengajuanData] = useState<FormPengajuan[]>([]);
  const [allPengajuanData, setAllPengajuanData] = useState<FormPengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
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

  useEffect(() => {
    const userData = Cookies.get("user_info");
    if (userData) {
      try {
        const parsed: UserCookie = JSON.parse(userData);
        console.log("👤 User info untuk laporan:", parsed);
        setUserInfo(parsed);
      } catch (err) {
        console.error("Gagal parse cookie:", err);
      }
    }
  }, []);

  // Fetch data pengajuan YANG DIKIRIM oleh user ini
  useEffect(() => {
    async function fetchPengajuanDikirim() {
      if (!userInfo) return;
      
      const userId = userInfo.id; // ID user yang login
      if (!userId) {
        setIsLoading(false);
        return;
      }

      console.log("🔍 Fetch pengajuan yang DIKIRIM oleh user ID:", userId);
      setIsLoading(true);
      
     try {
        // Endpoint baru: pengajuan yang dikirim oleh user ini
        const response = await fetch(
          `${apiUrl}/pengajuan/laporan/dikirim/${userId}`,
          { credentials: "include" }
        );

        console.log("📡Response status:", response.status);
        
        // [FIX] Tambahkan pengecekan 404 INI agar console tidak merah
        if (response.status === 404) {
          setPengajuanData([]);
          setAllPengajuanData([]);
          return;
        }

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log("📦 Data dari endpoint:", result);
        
        const rawData: FormPengajuan[] = result.data || [];
        console.log("📊 Jumlah data yang dikirim:", rawData.length);
        
        if (rawData.length > 0) {
          console.log("📝 Contoh data:", rawData[0]);
        }
        
        // Simpan semua data
        setAllPengajuanData(rawData);
        
        // Sorting: Terbaru paling atas
        const sortedData = rawData.sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );

        setPengajuanData(sortedData);
        
      } catch (error) {
        console.error("❌ Fetch error:", error);
        setPengajuanData([]);
        setAllPengajuanData([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchPengajuanDikirim();
  }, [userInfo]);

 
  

  // --- FUNGSI UNTUK MENDAPATKAN STATUS FILTER ITEM ---
  const getItemFilterStatus = (item: FormPengajuan): FilterStatus => {
    if (item.id_validator_opd === null || item.id_validator_opd === 0) {
      return "Menunggu Validasi";
    } else if (item.keterangan_validasi === "DITOLAK") {
      return "Ditolak";
    } else if (item.keterangan_validasi === "DISETUJUI") {
      return "Disetujui";
    }
    return "Menunggu Validasi";
  };

  // --- 1. FILTER DATA (SEARCH + STATUS) ---
  const filteredData = pengajuanData.filter((item) => {
    // Filter Search
    const matchesSearch = 
      item.judul_pengajuan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nama_pemohon.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Filter Status (Biarkan logika ini)
    let matchesStatus = true;
    if (activeFilter !== "all") {
      const itemStatus = getItemFilterStatus(item);
      matchesStatus = itemStatus === activeFilter;
    }

    // [TAMBAH] Filter Date Range
    let matchesDate = true;
    if (dateFrom || dateTo) {
      const itemDate = new Date(item.created_at);
      const checkDate = new Date(itemDate.setHours(0,0,0,0));

      if (dateFrom) {
           const from = new Date(dateFrom);
           from.setHours(0,0,0,0);
           if (checkDate < from) matchesDate = false;
      }
      if (dateTo && matchesDate) {
           const to = new Date(dateTo);
           to.setHours(0,0,0,0);
           if (checkDate > to) matchesDate = false;
      }
    }

    // Gabungkan semua filter
    return matchesSearch && matchesStatus && matchesDate;
  });

  // --- 2. HITUNG JUMLAH UNTUK SETIAP FILTER ---
  const filterOptions: FilterOption[] = [
    {
      key: "all",
      label: "Semua Status",
      count: allPengajuanData.length
    },
    {
      key: "Menunggu Validasi",
      label: "Menunggu Validasi",
      count: allPengajuanData.filter(item => 
        item.id_validator_opd === null || item.id_validator_opd === 0
      ).length
    },
    {
      key: "Ditolak",
      label: "Ditolak",
      count: allPengajuanData.filter(item => 
        item.keterangan_validasi === "DITOLAK"
      ).length
    },
    {
      key: "Disetujui",
      label: "Disetujui",
      count: allPengajuanData.filter(item => 
        item.keterangan_validasi === "DISETUJUI"
      ).length
    }
  ];

  // --- 3. FUNGSI UNTUK LABEL DAN WARNA FILTER ---
  const getFilterLabel = (filterKey: FilterStatus): string => {
    switch (filterKey) {
      case "Menunggu Validasi":
        return "Menunggu Validasi";
      case "Ditolak":
        return "Ditolak";
      case "Disetujui":
        return "Disetujui";
      default:
        return "Semua Status";
    }
  };

  const getStatusColor = (filterKey: FilterStatus): string => {
    switch (filterKey) {
      case "Menunggu Validasi":
        return "text-yellow-600";
      case "Ditolak":
        return "text-red-600";
      case "Disetujui":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  // --- 4. PAGINATION LOGIC ---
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

  // --- 5. DEFINISI KOLOM TABEL ---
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
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <ExternalLink className="w-3 h-3" />
            <span>Ke: {item.opd?.nama_opd || `OPD ${item.id_opd}`}</span>
          </div>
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
      fieldId: "tanggal_validasi",
      label: "Tanggal Validasi",
      render: (item) => (
        <div className="text-center">
          {item.tanggal_validasi ? 
            new Date(item.tanggal_validasi).toLocaleDateString('id-ID') : 
            <span className="text-gray-400">-</span>
          }
        </div>
      ),
    },
    {
      fieldId: "aksi",
      label: "Aksi",
      className: "text-center",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() =>
              router.push(`/opd/dashboard/laporan-opd/eksternal/detail/${item.id_form_pengajuan}`)
            }
            className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border transition-all shadow-sm flex items-center gap-1"
          >
            <FileText className="w-4 h-4"/>
            Detail
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 w-full">
      
      {/* HEADER ATAS: BREADCRUMB (Kiri) & DATE PICKER (Kanan) */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 px-1">
        
        {/* 1. Breadcrumb */}
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black">
                <House className="w-5 h-5" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard/laporan-opd" className="text-lg text-gray-700 hover:text-black">
                Laporan
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">Eksternal</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* 2. Date Picker */}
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

      {/* HEADER PAGE */}
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Laporan Pengajuan Eksternal
        </h1>
        <p className="text-gray-600">
          Daftar pengajuan yang telah Anda kirim ke OPD lain dan status validasinya.
        </p>
      </div>

      {/* CARD CONTENT */}
      <Card className="border-gray-200 shadow-sm bg-white">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-4 w-full">
              {/* SEARCH */}
              <div className="w-full sm:w-72">
                <Search
                  placeholder="Cari judul atau OPD tujuan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* FILTER DROPDOWN */}
              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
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
                          <div className={`w-2 h-2 rounded-full ${filter.key === "Menunggu Validasi" ? "bg-yellow-500" :
                            filter.key === "Ditolak" ? "bg-red-500" :
                              filter.key === "Disetujui" ? "bg-green-500" :
                                "bg-gray-500"
                            }`} />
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
          </div>
        </CardHeader>

        <CardContent>
          <Table
            data={currentItems}
            columns={columns}
            isLoading={isLoading}
            emptyMessage={
              searchQuery || activeFilter !== "all"
                ? `Tidak ditemukan pengajuan dengan kriteria yang dipilih`
                : "Belum ada pengajuan eksternal yang Anda kirim."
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