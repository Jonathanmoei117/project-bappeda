"use client";

import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator} from "@/app/ui/breadcrumb";
import React, { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/app/ui/card";
import { Star, StarHalf, MoreHorizontal, ChevronLeft, ChevronRight, Filter, Check, Home, Calendar as CalendarIcon} from "lucide-react"; 
import api from "@/lib/axios";
import { Penilaian, OfficerSummary } from "@/types/layanan";
import Search from "@/components/search/search";
import { Table, Columns } from "@/components/table/table";
import { Button } from "@/app/ui/button";
import { AlertNotification } from "@/app/ui/Alert";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/ui/popover";
import { Calendar } from "@/app/ui/calendar";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface ApiResponse {
  data: Penilaian[];
}

export default function RatingKepegawaianPage() {
  const searchParams = useSearchParams();
  
  // --- STATE TANGGAL (Tanpa tombol aktifkan, langsung filter) ---
  const [dateFrom, setDateFrom] = useState<Date | undefined>(undefined);
  const [dateTo, setDateTo] = useState<Date | undefined>(undefined);
  const [isCalendarFromOpen, setIsCalendarFromOpen] = useState(false);
  const [isCalendarToOpen, setIsCalendarToOpen] = useState(false);

  // --- STATE DATA ---
  const [rawRatings, setRawRatings] = useState<Penilaian[]>([]);
  const [isLoading, setIsLoading] = useState(true); // Default loading true saat mount
  const [isDetailLoading, setIsDetailLoading] = useState(false); 
  
  // --- STATE INTERAKSI ---
  const [selectedOfficerName, setSelectedOfficerName] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("query") || "");
  
  const [filterType, setFilterType] = useState<"Terbaru" | "Saran" | "Masukan">("Terbaru");
  const [isFilterOpen, setIsFilterOpen] = useState(false); 

  // Pagination Kanan
  const [commentPage, setCommentPage] = useState(1);
  const commentsPerPage = 5;

  // Batas Kalender
  const currentYear = new Date().getFullYear();
  const minDate = new Date(2000, 0, 1);
  const maxDate = new Date(currentYear + 5, 11, 31);

  // --- 1. FUNGSI FETCH DATA (Jalan otomatis saat Mount) ---
  useEffect(() => {
    const fetchRatings = async () => {
      setIsLoading(true);
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
        const response = await api.get<ApiResponse>(`${apiUrl}/penilaian/opd`); 
        
        const data = response.data?.data || [];
        setRawRatings(data);
      } catch (error) {
        console.error("Gagal ambil data rating:", error);
        AlertNotification("Gagal", "Gagal mengambil data penilaian.", "error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRatings();
  }, []); // Empty dependency array = Reset setiap kali pindah menu/halaman baru

  // --- 2. HANDLER TANGGAL ---
  const handleDateSelect = (type: 'from' | 'to', date: Date | undefined) => {
    // Reset seleksi petugas saat tanggal berubah agar data konsisten
    setSelectedOfficerName(null);

    if (type === 'from') {
      setDateFrom(date); 
      setIsCalendarFromOpen(false);
      if (date && dateTo && date > dateTo) setDateTo(undefined); 
    } else {
      setDateTo(date); 
      setIsCalendarToOpen(false);
    }
  };

  // --- 3. FILTER DATA BY DATE & GROUPING ---
  const officerList: OfficerSummary[] = useMemo(() => {
    // Jika tanggal belum dipilih, return kosong (atau bisa diganti logic untuk tampilkan semua)
    if (!dateFrom || !dateTo) return [];

    const startDate = new Date(dateFrom); startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(dateTo); endDate.setHours(23, 59, 59, 999);

    const filteredByDate = rawRatings.filter(item => {
      const itemDate = new Date(item.created_at);
      return itemDate >= startDate && itemDate <= endDate;
    });
    
    const groups: { [key: string]: OfficerSummary } = {};
    
    filteredByDate.forEach((item) => {
      const name = item.nama_pengisi || "Anonim"; 
      
      if (!groups[name]) {
        groups[name] = {
          name: name, 
          totalScore: 0, 
          count: 0, 
          average: "0",
          latestLayanan: item.jenis_pelayanan?.nama_standar || "-",
          reviews: []
        };
      }
      groups[name].totalScore += item.rating;
      groups[name].count += 1;
      groups[name].reviews.push(item);
    });

    return Object.values(groups).map(officer => ({
      ...officer,
      average: (officer.totalScore / officer.count).toFixed(2)
    }));
  }, [rawRatings, dateFrom, dateTo]);

  // --- 4. LOGIKA SELEKSI & FILTER PENCARIAN ---
  const selectedOfficer = useMemo(() => {
    if (!selectedOfficerName) return null;
    return officerList.find(o => o.name === selectedOfficerName) || null;
  }, [officerList, selectedOfficerName]);

  const filteredOfficers = useMemo(() => {
    return officerList.filter((officer) =>
      officer.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [officerList, searchTerm]);

  // --- 5. DATA PROCESSING CARD KANAN (KOMENTAR) ---
  const processedComments = useMemo(() => {
    if (!selectedOfficer) return [];
    
    let data = [...selectedOfficer.reviews];
    // Sort Descending (Terbaru diatas)
    data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    if (filterType === "Saran") {
      data = data.filter(item => item.saran && item.saran.length > 2 && item.saran !== "-");
    } else if (filterType === "Masukan") {
      data = data.filter(item => item.masukan && item.masukan.length > 2 && item.masukan !== "-");
    } 

    return data;
  }, [selectedOfficer, filterType]);

  const currentComments = useMemo(() => {
    const start = (commentPage - 1) * commentsPerPage;
    return processedComments.slice(start, start + commentsPerPage);
  }, [processedComments, commentPage]);

  // Logic Pagination
  const totalItems = processedComments.length;
  const totalCommentPages = Math.ceil(totalItems / commentsPerPage);
  const startRange = (commentPage - 1) * commentsPerPage + 1;
  const endRange = Math.min(commentPage * commentsPerPage, totalItems);

  // --- 6. FUNGSI INTERAKSI UI ---
  const handleSelectOfficer = (officerName: string) => {
    setIsDetailLoading(true); 
    setSelectedOfficerName(officerName); 
    setFilterType("Terbaru"); 
    setCommentPage(1); 
    setTimeout(() => { setIsDetailLoading(false); }, 300);
  };

  const handleFilterChange = (type: "Terbaru" | "Saran" | "Masukan") => {
    if (filterType === type) { setIsFilterOpen(false); return; }
    setIsDetailLoading(true);
    setFilterType(type);
    setCommentPage(1);
    setIsFilterOpen(false);
    setTimeout(() => setIsDetailLoading(false), 300);
  };

  const handlePageChange = (newPage: number) => {
    setIsDetailLoading(true);
    setCommentPage(newPage);
    setTimeout(() => setIsDetailLoading(false), 300);
  };

  const renderStars = (ratingInput: number | string, iconClass: string = "w-5 h-5") => {
    const rating = typeof ratingInput === 'string' ? parseFloat(ratingInput) : ratingInput;
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (rating >= i) {
        stars.push(<Star key={i} className={`${iconClass} text-yellow-400 fill-yellow-400`} />);
      } else if (rating >= i - 0.5) {
        stars.push(
          <div key={i} className="relative">
             <Star className={`${iconClass} text-gray-200 absolute top-0 left-0`} />
             <StarHalf className={`${iconClass} text-yellow-400 fill-yellow-400 relative z-10`} />
          </div>
        );
      } else {
        stars.push(<Star key={i} className={`${iconClass} text-gray-200`} />);
      }
    }
    return stars;
  };

  const DetailLoading = () => (
    <div className="flex flex-col items-center justify-center h-full space-y-4 animate-in fade-in duration-300">
        <div className="w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-blue-500 text-sm font-medium">Memuat data...</p>
    </div>
  );

  const columns: Columns<OfficerSummary>[] = [
    {
      fieldId: "name", 
      label: "Nama Petugas", // Label Header Tabel
      render: (item) => (
        <div className="py-2 pr-2">
          <p 
            className={`text-sm font-semibold transition-colors leading-snug whitespace-normal break-words ${
              selectedOfficerName === item.name ? "text-blue-700" : "text-gray-800"
            }`}
          >
            {item.name}
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="p-2 min-h-screen w-full">
      {/* HEADER: BREADCRUMB & DATE CONTROL */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-4 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200">
                <Home className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Penilaian
              </BreadcrumbPage>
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
      <div className="mb-6 px-1 text-center">
         <h1 className="text-3xl font-bold text-[#004e5d]">Evaluasi Kinerja</h1>
         <p className="text-gray-500 mt-2 text-lg">Analisis Rating dan Masukan Per Petugas.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* === CARD 1: DAFTAR NAMA === */}
        <Card className="col-span-1 bg-white border shadow-sm flex flex-col overflow-hidden h-fit max-h-[650px]">
          <CardHeader className="border-b px-4 py-4 bg-white sticky top-0 z-10 space-y-0">
            <Search 
                placeholder="Cari Nama Petugas..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                // Tidak perlu disabled karena selalu aktif jika data ada
            />
          </CardHeader>
          <CardContent className="p-0 overflow-y-auto custom-scrollbar">
            <Table 
              data={filteredOfficers} 
              columns={columns} 
              totalDataCount={filteredOfficers.length}
              isLoading={isLoading} 
              itemsPerPage={filteredOfficers.length > 0 ? filteredOfficers.length : 1}
              currentPage={1}
              totalPages={1}
              onRowClick={(item) => handleSelectOfficer(item.name)} 
              emptyMessage={!dateTo ? "Silakan pilih rentang tanggal." : "Tidak ada data ditemukan."}
            />
          </CardContent>
        </Card>

        {/* === CARD 2: DETAIL STATISTIK === */}
        <Card className="col-span-1 md:col-span-2 bg-white border shadow-sm h-[650px] flex flex-col">
          <CardContent className="p-0 h-full flex flex-col relative overflow-hidden">
            
            {!selectedOfficer ? (
              // Empty State
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6"><MoreHorizontal className="w-12 h-12 text-gray-300" /></div>
                <h3 className="text-xl font-semibold text-gray-900">
                    {!dateTo ? "Pilih Periode Tanggal" : "Pilih Nama Petugas"}
                </h3>
                <p className="text-gray-500 max-w-sm mx-auto mt-2">
                    {!dateTo ? "Silakan pilih tanggal untuk memuat data." : "Klik nama Petugas di kiri untuk melihat detail rating dan komentar."}
                </p>
              </div>
            ) : isDetailLoading ? (
              <DetailLoading />
            ) : (
              <>
                {/* 1. HEADER INFO (FIXED) */}
                <div className="flex-none p-8 border-b border-gray-100 bg-gradient-to-b from-white to-gray-50/50 z-10">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-5">
                      {/* [UPDATE] Tambahkan Label Nama Petugas */}
                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">
                          Nama Petugas :
                        </span>
                        <h2 className="text-3xl font-bold text-gray-800 leading-tight">
                          {selectedOfficer.name}
                        </h2>
                      </div>
                    </div>

                    <div className="text-right">
                      {/* ... (bagian Rata-rata Rating biarkan tetap sama) ... */}
                      <div className="flex flex-col items-end justify-center">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">
                          Rata-rata Rating
                        </span>
                        
                        <span className="text-6xl font-extrabold text-gray-800 tracking-tighter leading-none">
                          {selectedOfficer.average}
                        </span>

                        <div className="flex items-center gap-0.5 mt-2">
                          {renderStars(selectedOfficer.average)}
                        </div>

                        <p className="text-xs text-gray-400 mt-2">
                          {selectedOfficer.count} Ulasan
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. TOOLBAR FILTER (FIXED - KANAN ATAS) */}
                <div className="flex-none px-8 py-3 bg-white border-b border-gray-100 flex items-center justify-end z-10 shadow-sm">
                   <div className="relative">
                      <Button 
                        variant="outline" size="sm" onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="flex items-center gap-2 bg-white border-gray-300 hover:bg-gray-50 text-gray-700 h-8 text-xs"
                      >
                        <Filter className="w-3.5 h-3.5" /> <span>Filter: {filterType}</span>
                      </Button>

                      {isFilterOpen && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setIsFilterOpen(false)} />
                          <div className="absolute top-9 right-0 z-20 w-48 bg-white border border-gray-200 rounded-lg shadow-xl py-1 animate-in fade-in zoom-in-95 duration-200">
                            {[
                              { label: "Terbaru", value: "Terbaru" },
                              { label: "Hanya Saran", value: "Saran" },
                              { label: "Hanya Masukan", value: "Masukan" },
                            ].map((option) => (
                              <button
                                key={option.value}
                                onClick={() => handleFilterChange(option.value as "Terbaru" | "Saran" | "Masukan")}
                                className="w-full text-left px-4 py-2 text-xs hover:bg-blue-50 text-gray-700 hover:text-blue-700 flex items-center justify-between"
                              >
                                {option.label}
                                {filterType === option.value && <Check className="w-3.5 h-3.5 text-blue-600" />}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                </div>

                {/* 3. LIST KOMENTAR (SCROLLABLE) */}
                <div className="flex-1 overflow-y-auto bg-gray-50/30 p-8 custom-scrollbar">
                  <div className="space-y-4">
                    {currentComments.length > 0 ? currentComments.map((review, index) => (
                      <div key={review.id || index} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-3">
                          
                          {/* UPDATE: Layout Nomor, Layanan, dan Tanggal */}
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2 py-1 rounded">
                                {(commentPage - 1) * commentsPerPage + index + 1}
                                </span>
                                {/* Nama Layanan Terkait (Berjejer dengan nomor) */}
                                <span className="text-sm font-semibold text-gray-700">
                                    {review.jenis_pelayanan?.nama_standar || "Layanan Umum"}
                                </span>
                            </div>
                            
                            {/* Tanggal (Di bawah) */}
                            <span className="text-xs text-gray-400 pl-1">
                                {new Date(review.created_at).toLocaleDateString("id-ID", { 
                                    day: 'numeric', 
                                    month: 'long', 
                                    year: 'numeric' 
                                })}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-0.5">
                            {renderStars(review.rating, "w-3 h-3")}
                          </div>
                        </div>

                        <div className="grid gap-3">
                          {(filterType !== "Masukan") && (
                            <div className={`relative pl-3 border-l-2 ${review.saran && review.saran !== "-" ? "border-blue-400" : "border-gray-200"}`}>
                              <p className="text-xs text-blue-500 font-semibold mb-0.5">Saran</p>
                              <p className="text-sm text-gray-700 italic">&quot;{review.saran || "-"}&quot;</p>
                            </div>
                          )}
                          {(filterType !== "Saran") && (
                            <div className={`relative pl-3 border-l-2 ${review.masukan && review.masukan !== "-" ? "border-green-400" : "border-gray-200"}`}>
                              <p className="text-xs text-green-600 font-semibold mb-0.5">Masukan</p>
                              <p className="text-sm text-gray-700 italic">&quot;{review.masukan || "-"}&quot;</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )) : (
                       <div className="text-center py-10 text-gray-400 text-sm">
                         Tidak ada data untuk filter &quot;{filterType}&quot;
                       </div>
                    )}
                  </div>
                </div>
                
                {/* 4. FOOTER PAGINATION & INFO (FIXED BOTTOM - CENTER) */}
                <div className="flex-none p-4 bg-white border-t border-gray-100 flex items-center justify-center gap-6 z-10">
                    {/* Info Data */}
                    <span className="text-xs text-gray-500 font-medium">
                        {totalItems > 0 
                          // UBAH DISINI: Ganti ${totalItems} menjadi ${endRange}
                          ? `Menampilkan ${startRange} - ${endRange} dari ${endRange} data`
                          : "Tidak ada data"
                        }
                    </span>

                    {/* Tombol Pagination */}
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="h-8 w-8" 
                        disabled={commentPage === 1} 
                        onClick={() => handlePageChange(commentPage - 1)}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="h-8 w-8" 
                        disabled={commentPage === totalCommentPages || totalCommentPages === 0} 
                        onClick={() => handlePageChange(commentPage + 1)}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}