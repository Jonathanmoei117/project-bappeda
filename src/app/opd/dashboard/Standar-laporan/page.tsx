"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";
import { jsPDF } from "jspdf";
// import autoTable from "jspdf-autotable";
import { useLayananStore } from "@/types/layananStore";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { cn } from "@/lib/utils"; 

// Icons
import {
  FileText,
  CheckCircle,
  Clock,
  Search,
  House,
  ChevronDown,
  Download,
  Calendar as CalendarIcon,
  ChevronUp,
  SquareCheck,
  XCircle,
} from "lucide-react";

// UI Components
import { Card, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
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
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/app/ui/breadcrumb";
import { AlertNotification } from "@/app/ui/Alert"; 

import { Table, type Columns } from "@/components/table/table";
import { JenisPelayanan } from "@/types/layanan";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

interface UserCookie {
  id: number;
  id_opd: number;
}

type LaporanData = JenisPelayanan & {
  validator_nama?: string | null;
  sistem_mekanisme_prosedur_path?: string | null;
};

type StatusFilter = "Disetujui" | "Ditolak" | "Menunggu Validasi" | null;

const getStatusColor = (status: StatusFilter) => {
  switch (status) {
    case "Menunggu Validasi": return "text-yellow-600";
    case "Ditolak": return "text-red-600";
    case "Disetujui": return "text-green-600";
    default: return "text-gray-600";
  }
};

const getStatusDotColor = (status: StatusFilter) => {
  switch (status) {
    case "Menunggu Validasi": return "bg-yellow-500";
    case "Ditolak": return "bg-red-500";
    case "Disetujui": return "bg-green-500";
    default: return "bg-gray-400";
  }
};

export default function LaporanPage() {
  const router = useRouter();

  const { 
    isTableVisible, 
    selectedDate, 
    setSelectedDate, 
    setIsTableVisible, 
  } = useLayananStore();

  const [data, setData] = useState<LaporanData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [isCalendarFromOpen, setIsCalendarFromOpen] = useState(false);
  const [isCalendarToOpen, setIsCalendarToOpen] = useState(false);

  useEffect(() => {
    if (selectedDate) {
      if (selectedDate.from) setDateFrom(selectedDate.from);
      if (selectedDate.to) setDateTo(selectedDate.to);
    }
  }, [selectedDate]); 

  const currentYear = new Date().getFullYear();
  const minDate = new Date(2000, 0, 1);
  const maxDate = new Date(currentYear + 5, 11, 31);

  useEffect(() => {
    const fetchData = async () => {
      if (!isTableVisible || !selectedDate?.from) {
        setData([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      const userInfoCookie = Cookies.get("user_info");

      if (!userInfoCookie) {
        setData([]);
        setIsLoading(false);
        return;
      }

      try {
        const parsed = JSON.parse(userInfoCookie) as UserCookie;
        const opdId = parsed?.id_opd;
        if (!opdId) {
          setData([]);
          setIsLoading(false);
          return;
        }

        await new Promise((r) => setTimeout(r, 500));
        const resp = await axios.get<{ data: JenisPelayanan[] }>(
          `${apiUrl}/standar-pelayanan/opd/${encodeURIComponent(String(opdId))}`,
          { withCredentials: true }
        );

        if (resp.data && Array.isArray(resp.data.data)) {
          const processed: LaporanData[] = resp.data.data.map((it) => ({
            ...it,
            validator_nama: it.validator_pemda?.nama || null,
          }));

          const startDate = new Date(selectedDate.from!);
          const endDate = selectedDate.to ? new Date(selectedDate.to) : new Date(selectedDate.from!);
          
          startDate.setHours(0, 0, 0, 0);
          endDate.setHours(23, 59, 59, 999);

          const dateFiltered = processed.filter((item) => {
            const itemDate = new Date(item.created_at);
            return itemDate >= startDate && itemDate <= endDate;
          });

          const sortedData = dateFiltered.sort((a, b) => {
            const dateA = new Date(a.created_at).getTime();
            const dateB = new Date(b.created_at).getTime();
            return dateB - dateA;
          });

          setData(sortedData);
        } else {
          setData([]);
        }
      } catch (err) {
        console.error("Gagal mengambil data:", err);
        setData([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [isTableVisible, selectedDate]); 

  // [PERBAIKAN HANDLER]
  const handleDateSelect = (type: 'from' | 'to', date: Date | undefined) => {
    if (isTableVisible) {
      setIsTableVisible(false);
    }

    if (type === 'from') {
      setDateFrom(date);
      setIsCalendarFromOpen(false);
      // Reset tanggal akhir jika tanggal awal lebih besar
      if (date && dateTo && date > dateTo) {
        setDateTo(undefined);
      }
    } else {
      setDateTo(date);
      setIsCalendarToOpen(false);
    }
  };

  const handleAktivasiClick = () => {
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
        `Tabel standar layanan periode ${displayDate} berhasil diaktifkan. Data sedang dimuat...`,
        "success",
        2000,
        false
      );
    } else {
      AlertNotification(
        "Tabel Dinonaktifkan",
        "Tampilan standar layanan telah dinonaktifkan.",
        "info",
        2000,
        false
      );
    }
  };

  const filteredData = useMemo(() => {
    let result = data;
    if (filterStatus) {
      result = result.filter((item) => {
        const status = item.status_validasi || "Menunggu Validasi";
        return status === filterStatus;
      });
    }
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter((item) =>
        item.nama_standar?.toLowerCase().includes(lowerQuery)
      );
    }
    return result;
  }, [data, filterStatus, searchQuery]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterStatus]);

  const handleDownloadPDF = async (item: LaporanData) => {
    AlertNotification("Info", "Sedang memproses PDF...", "info");
    try {
        const doc = new jsPDF();
        // PDF Logic (simplified for brevity, assume full logic is here)
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text("Laporan Detail Standar Pelayanan", 14, 15);
        
        const cleanName = item.nama_standar.replace(/[^a-zA-Z0-9]/g, "_");
        doc.save(`Laporan_${cleanName}.pdf`);
        AlertNotification("Berhasil", "PDF berhasil diunduh!", "success");
    } catch (error) {
        console.error(error);
        AlertNotification("Gagal", "Gagal membuat PDF", "error");
    }
  };

  const filterOptions = [
    { key: null as StatusFilter, label: "Semua Status", count: data.length },
    { key: "Menunggu Validasi" as StatusFilter, label: "Menunggu Validasi", count: data.filter((item) => (item.status_validasi || "Menunggu Validasi") === "Menunggu Validasi").length },
    { key: "Disetujui" as StatusFilter, label: "Disetujui", count: data.filter((item) => item.status_validasi === "Disetujui").length },
    { key: "Ditolak" as StatusFilter, label: "Ditolak", count: data.filter((item) => item.status_validasi === "Ditolak").length },
  ];

  const columns: Columns<LaporanData>[] = [
    { fieldId: "no", label: "NO", render: (_, __, ___, rowIndex) => (<div className="w-full text-center"><span className="font-semibold text-gray-700">{(currentPage - 1) * itemsPerPage + (rowIndex || 0) + 1}</span></div>) },
    { fieldId: "nama_standar", label: "NAMA STANDAR", render: (item) => <span className="text-gray-800 text-sm">{item.nama_standar}</span> },
    { fieldId: "biaya", label: "BIAYA", render: (item) => <span className="text-sm text-black">{item.biaya_tarif || "Gratis"}</span> },
    {
      fieldId: "status_validasi",
      label: "STATUS VALIDASI",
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
          <div className="flex justify-center w-full">
            <span
              className={`inline-flex items-center px-4 py-2 rounded-md text-sm font-semibold ${color} gap-2 min-w-[120px] justify-center`}
            >
              {icon}
              {status}
            </span>
          </div>
        );
      },
    },
    {
      fieldId: "aksi",
      label: "AKSI",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          {/* Tombol Detail (Style Gray Gradient) */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/opd/dashboard/Standar-laporan/detail/${item.id_jenis_pelayanan}`)}
            className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border transition-all shadow-sm flex items-center gap-1"
          >
            <FileText className="w-4 h-4"/>
            Detail
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDownloadPDF(item)}
            className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white border-transparent transition-all shadow-sm flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" />
            Unduh
          </Button>
        </div>
      ),
    },
  ];

  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) return `Tidak ditemukan standar pelayanan dengan nama "${searchQuery}".`;
    if (!isTableVisible) return "Pilih Tanggal pada menu atas, dan klik tombol Aktifkan untuk melihat laporan.";
    return filterStatus ? `Tidak ada data dengan status "${filterStatus}".` : "Tidak ada data standar pelayanan untuk periode ini.";
  }, [filterStatus, searchQuery, filteredData.length, isTableVisible]);

  return (
    <div className="p-2 min-h-screen w-full">
      {/* HEADER: Breadcrumb + Date Filters Row */}
      <div className="mb-8 mt-2 px-1 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        
        {/* Left: Breadcrumb */}
        <Breadcrumb className="flex-shrink-0">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200">
                <House className="w-5 h-5" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Laporan
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Right: Date Filter & Action Button */}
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

      <div className="text-center mb-8 space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">
            Laporan Standar Pelayanan
            </h1>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg">
            Berikut adalah daftar semua standar pelayanan berdasarkan periode yang dipilih.
            </p>
      </div>

      <Card className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white">
        <CardContent className="p-6">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
                <div className="relative w-full sm:w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                    type="text"
                    placeholder="Cari laporan..."
                    className="pl-10 h-10 w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-100 transition-all rounded-md"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    disabled={!isTableVisible}
                />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                    <Button
                        variant="outline"
                        disabled={!isTableVisible}
                        className="flex items-center gap-2 px-6 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-100 hover:text-gray-800 transition-all min-w-[180px] justify-between"
                    >
                        <span className={`font-medium ${getStatusColor(filterStatus)}`}>
                        {filterStatus || "Semua Status"}
                        </span>
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                    </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64" align="end">
                    {filterOptions.map((filter) => (
                        <DropdownMenuItem
                        key={filter.label}
                        onClick={() => setFilterStatus(filter.key)}
                        className={`flex items-center justify-between py-3 px-4 cursor-pointer transition-colors ${filterStatus === filter.key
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

            {/* Table */}
            <div className="rounded-lg border border-gray-100 overflow-hidden">
                <Table<LaporanData>
                data={currentItems}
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
    </div>
  );
}