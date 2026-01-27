"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { FileText, CheckCircle, AlertCircle, Clock, Search, House, ChevronDown, Download, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { cn } from "@/lib/utils"; 
import { Card, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/app/ui/dropdown-menu";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/ui/popover";
import { Calendar } from "@/app/ui/calendar";
import { Table, type Columns } from "@/components/table/table";
import { JenisPelayanan } from "@/types/layanan";
import { motion } from "framer-motion";
import LayoutEffect from "@/app/LayoutEffect";
import { AlertNotification } from "@/app/ui/Alert";
import { useLayananStore } from "@/types/layananStore";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

interface UserCookie {
  id: number;
  id_opd: number;
}

type LaporanData = JenisPelayanan & {
  validator_nama?: string | null;
  sistem_mekanisme_prosedur_path?: string | null;
  gambar_alur_path?: string | null;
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

// --- HELPER FORMAT BIAYA ---
const formatBiaya = (value: string | undefined | null) => {
    const raw = value?.toString().trim() || "";
    if (!raw || raw === "0" || /^gratis$/i.test(raw)) return "Gratis";
    const clean = raw.replace(/Rp|\.|,|\s/gi, "");
    if (/^\d+$/.test(clean)) {
        const num = Number(clean);
        if (num === 0) return "Gratis";
        return `Rp ${num.toLocaleString("id-ID")}`;
    }
    return raw;
};

export default function LaporanPage() {
  const router = useRouter();

  // --- 1. STATE LOKAL & STORE ---
  const { 
    laporanDateFrom: dateFrom,
    setLaporanDateFrom: setDateFrom,
    laporanDateTo: dateTo, 
    setLaporanDateTo: setDateTo,
    laporanCachedData: data, // Ambil data dari Store
    setLaporanCachedData: setData // Setter untuk Store
  } = useLayananStore();

  const [isCalendarFromOpen, setIsCalendarFromOpen] = useState(false);
  const [isCalendarToOpen, setIsCalendarToOpen] = useState(false);

  const currentYear = new Date().getFullYear();
  const minDate = new Date(2000, 0, 1);
  const maxDate = new Date(currentYear + 5, 11, 31);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [isManualLoading, setIsManualLoading] = useState<boolean>(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // ============================================================================
  // LOGIC RESET (PENTING: Agar saat pindah menu data benar-benar bersih)
  // ============================================================================
  useEffect(() => {
    // 1. Reset saat MASUK halaman
    setDateFrom(undefined);
    setDateTo(undefined);
    setData([]);

    // 2. Reset saat KELUAR halaman (Cleanup)
    return () => {
      setDateFrom(undefined);
      setDateTo(undefined);
      setData([]);
    };
  // [GANTI BARIS INI]
  }, [setDateFrom, setDateTo, setData]);

  // --- HANDLER DATE ---
  const handleDateSelect = (type: 'from' | 'to', date: Date | undefined) => {
    // Kosongkan data saat tanggal diganti agar user tahu proses sedang berjalan
    setData([]); 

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

  const handleStatusChange = (status: StatusFilter) => {
    setIsManualLoading(true);
    setFilterStatus(status);
    setTimeout(() => {
      setIsManualLoading(false);
    }, 800);
  };

  const getStatusBorderColor = (status: StatusFilter) => {
    switch (status) {
      case "Disetujui": return "border-l-emerald-500";
      case "Ditolak": return "border-l-red-500";
      case "Menunggu Validasi": return "border-l-amber-500";
      default: return "border-l-gray-400";
    }
  };

  // --- FETCH DATA (OTOMATIS) ---
  useEffect(() => {
    if (!dateFrom || !dateTo) {
      if (data.length > 0) setData([]);
      return;
    }

    const fetchData = async () => {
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

          const startDate = new Date(dateFrom);
          startDate.setHours(0, 0, 0, 0);

          // [UPDATE] dateTo sudah pasti ada karena dicek di atas
          const endDate = new Date(dateTo);
          endDate.setHours(23, 59, 59, 999);

          const dateFiltered = processed.filter((item) => {
            const itemDate = new Date(item.created_at);
            return itemDate >= startDate && itemDate <= endDate;
          });

          const sortedData = dateFiltered.sort((a, b) => {
            const isDoneA = ["Disetujui", "Ditolak"].includes(a.status_validasi || "");
            const isDoneB = ["Disetujui", "Ditolak"].includes(b.status_validasi || "");

            if (!isDoneA && isDoneB) return -1;
            if (isDoneA && !isDoneB) return 1;

            if (!isDoneA && !isDoneB) {
              return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
            } else {
              return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
            }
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
  }, [dateFrom, dateTo, setData, data.length]);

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
    setIsLoading(true);
    setCurrentPage(page);
    setTimeout(() => {
      setIsLoading(false);
    }, 600);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterStatus]);

  // --- PDF DOWNLOAD ---
  // --- PDF DOWNLOAD ---
  const handleDownloadPDF = async (item: LaporanData) => {
    // [UPDATE 3] Hapus notifikasi loading awal ("Sedang menyiapkan...") agar lebih bersih
    
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20; 
      const startY = 10;

      // 1. LOGO
      const logoWidth = 22; 
      let logoHeight = 25;
      try {
          const logoUrl = '/bpd/madiun.png'; 
          const response = await fetch(logoUrl);
          if (response.ok) {
              const logoBlob = await response.blob();
              const logoBase64 = await new Promise<string>((resolve) => {
                  const reader = new FileReader();
                  reader.onloadend = () => resolve(reader.result as string);
                  reader.readAsDataURL(logoBlob);
              });
              const imgProps = doc.getImageProperties(logoBase64);
              logoHeight = (imgProps.height * logoWidth) / imgProps.width;
              doc.addImage(logoBase64, "PNG", margin, startY, logoWidth, logoHeight); 
          }
      } catch (err) { console.error(err); }

      // 2. KOP SURAT (DIPERBAIKI AGAR RAPI TURUN KE BAWAH)
      doc.setFont("times", "normal");
      const centerX = pageWidth / 2;
      
      // Hitung lebar area teks agar tidak menabrak logo (Margin Kiri + Logo + Spasi ... Spasi + Margin Kanan)
      // Kita beri batas aman sekitar 60 unit dari kiri dan kanan untuk teks tengah
      const textMaxWidth = pageWidth - (margin * 2) - 40; 

      doc.setFontSize(14);
      doc.text("PEMERINTAH KOTA MADIUN", centerX, startY + 6, { align: "center" });

      doc.setFont("times", "bold");
      doc.setFontSize(16);
      
      const namaDinas = item.opd?.nama_opd ? item.opd.nama_opd.toUpperCase() : "DINAS TERKAIT";
      
      // [UPDATE 1] Split teks nama dinas agar wrap otomatis jika kepanjangan
      const splitNama = doc.splitTextToSize(namaDinas, textMaxWidth);
      doc.text(splitNama, centerX, startY + 13, { align: "center" });

      // Hitung posisi Y baru berdasarkan berapa baris nama dinas tersebut
      // 7 adalah estimasi tinggi per baris untuk font size 16
      let currentHeaderY = startY + 13 + (splitNama.length * 7); 

      doc.setFont("times", "normal");
      doc.setFontSize(10);
      
      const alamat = item.opd?.alamat_opd || "Alamat Instansi Terkait";
      // Split alamat juga untuk jaga-jaga
      const splitAlamat = doc.splitTextToSize(alamat, textMaxWidth);
      doc.text(splitAlamat, centerX, currentHeaderY, { align: "center" });
      
      // Update Y lagi setelah alamat
      currentHeaderY += (splitAlamat.length * 5); 

      const telp = item.opd?.telepon ? `Telp. ${item.opd.telepon}` : "Telp. -";
      const email = item.opd?.email ? `Email: ${item.opd.email}` : "";
      const singkatan = item.opd?.singkatan ? `(${item.opd.singkatan})` : "";
      
      const kontakLine = `${telp} ${email ? " | " + email : ""} ${singkatan}`;
      doc.text(kontakLine, centerX, currentHeaderY, { align: "center" });

      // Garis Pemisah
      const lineY = currentHeaderY + 5;
      doc.setLineWidth(0.5);
      doc.line(margin, lineY, pageWidth - margin, lineY);
      doc.setLineWidth(1.5);
      doc.line(margin, lineY + 1.5, pageWidth - margin, lineY + 1.5);

      // 3. ISI & TABEL
      const contentStartY = lineY + 15;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("STANDAR PELAYANAN", centerX, contentStartY, { align: "center" });

      const formattedBiaya = formatBiaya(item.biaya_tarif);

      autoTable(doc, {
        startY: contentStartY + 10,
        head: [["No", "Komponen", "Uraian"]],
        body: [
          ["1", "Nama Standar", item.nama_standar],
          ["2", "Dasar Hukum", item.dasar_hukum],
          ["3", "Persyaratan", item.persyaratan],
          ["4", "Waktu Pelayanan", item.waktu_pelayanan],
          ["5", "Biaya / Tarif", formattedBiaya], 
          ["6", "Produk Pelayanan", item.produk_pelayanan],
          ["7", "Fasilitas", item.fasilitas],
          ["8", "Kompetensi Pelaksana", item.kompetensi_pelaksana],
          ["9", "Pengawasan Internal", item.pengawasan_internal],
          ["10", "Jumlah Pelaksana", `${item.jumlah_pelaksana || 0} orang`],
          ["11", "Jaminan Pelayanan", item.jaminan_pelayanan],
          ["12", "Saran & Masukan", item.saran_dan_masukan],
          ["13", "Jaminan Keamanan", item.jaminan_keamanan],
          ["14", "Evaluasi Kinerja", item.evaluasi_kinerja],
        ],
        theme: "grid",
        headStyles: { fillColor: [255, 255, 255], textColor: 0, fontStyle: "bold", halign: "center", valign: "middle", lineWidth: 0.1, lineColor: [0, 0, 0] },
        styles: { textColor: 0, fontSize: 10, cellPadding: 3, lineWidth: 0.1, lineColor: [0, 0, 0], valign: "top", fontStyle: "normal" },
        columnStyles: { 0: { halign: "center", cellWidth: 15 }, 1: { cellWidth: 50 } },
      });

      // 4. LAMPIRAN (BANYAK GAMBAR)
      const rawPath = item.gambar_alur_path || item.sistem_mekanisme_prosedur_path || "";
      const allFiles = rawPath.split(',').map(f => f.trim()).filter(f => f !== "");
      const imageFiles = allFiles.filter(file => /\.(jpeg|jpg|png|webp)$/i.test(file));

      if (imageFiles.length > 0) {
        const pageHeight = doc.internal.pageSize.getHeight();
        const maxContentHeight = pageHeight - (margin * 2); // Tinggi aman area konten
        
        // Buat halaman baru khusus untuk memulai lampiran agar terpisah dari tabel
        doc.addPage();
        let currentY = 20; // Posisi Y awal di halaman lampiran

        // Header Judul Lampiran Pertama
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("LAMPIRAN", centerX, currentY, { align: "center" });
        currentY += 15; // Beri jarak setelah judul

        for (let i = 0; i < imageFiles.length; i++) {
            const imageFile = imageFiles[i];
            try {
              let imgUrl = imageFile;
              if (!imgUrl.startsWith("http")) {
                const cleanPath = imageFile.replace(/^(\.\/|\/)/, "").replace(/^uploads\//, ""); 
                imgUrl = `${apiUrl}/file/${cleanPath}`;
              }

              const response = await fetch(imgUrl, { credentials: 'include' });
              if (response.ok) {
                const blob = await response.blob();
                if (blob.type.startsWith("image/")) {
                    const base64Img = await new Promise<string>((resolve) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(reader.result as string);
                        reader.readAsDataURL(blob);
                    });

                    // 1. Hitung Dimensi Gambar
                    const imgProps = doc.getImageProperties(base64Img);
                    const availableWidth = pageWidth - (margin * 2);
                    
                    // Hitung tinggi proporsional berdasarkan lebar halaman
                    let finalH = (imgProps.height * availableWidth) / imgProps.width;
                    let finalW = availableWidth;

                    // Batasi tinggi maksimum gambar agar tidak melebihi 1 halaman penuh
                    // Kita kurangi sedikit (misal 40 unit) untuk label teks
                    if (finalH > (maxContentHeight - 40)) {
                        finalH = maxContentHeight - 40; 
                        finalW = (imgProps.width * finalH) / imgProps.height; // Recalculate width
                    }

                    // Total ruang yang dibutuhkan (Label + Gambar + Jarak)
                    const spaceNeeded = finalH + 25; 

                    // 2. Cek Sisa Halaman (Smart Page Break)
                    // Jika posisi sekarang + ruang yg butuh > batas bawah halaman -> Buat Halaman Baru
                    if ((currentY + spaceNeeded) > (pageHeight - margin)) {
                        doc.addPage();
                        currentY = 20; // Reset ke atas
                    }

                    // 3. Render Label
                    const xPos = (pageWidth - finalW) / 2; // Biar gambar di tengah (center)
                    
                    doc.setFont("times", "italic");
                    doc.setFontSize(9);

                    // [UPDATE] Ambil nama file dari path (hapus folder/path-nya)
                    const originalFileName = imageFile.split(/[/\\]/).pop() || imageFile;
                    
                    // Tampilkan: Lampiran 1: nama_file.jpg
                    doc.text(`Lampiran ${i + 1}: ${originalFileName}`, margin, currentY);
                    
                    // Garis pemisah kecil di bawah label
                    doc.setLineWidth(0.1);
                    doc.line(margin, currentY + 2, pageWidth - margin, currentY + 2);
                    
                    currentY += 7; // Turun dikit buat gambar

                    // 4. Render Gambar
                    doc.addImage(base64Img, blob.type.includes("png") ? "PNG" : "JPEG", xPos, currentY, finalW, finalH);
                    
                    // 5. Update Posisi Y untuk gambar berikutnya
                    currentY += finalH + 15; // Tambah padding bawah 15 unit
                }
              }
            } catch (imgErr) { 
                console.error(`Skip gambar ke-${i+1}`, imgErr); 
            }
        }
      }

      const cleanName = item.nama_standar.replace(/[^a-zA-Z0-9]/g, "_");
      doc.save(`Laporan_${cleanName}.pdf`);
      
      AlertNotification("Selesai", "PDF berhasil diunduh.", "success", 1500);
      
    } catch (error) {
      console.error(error);
      AlertNotification("Gagal", "Terjadi kesalahan saat mengunduh PDF.", "error");
    }
  };
  
  const statusOptions = [
    { key: null as StatusFilter, label: "Semua Status", count: data.length },
    {
      key: "Menunggu Validasi" as StatusFilter,
      label: "Menunggu Validasi",
      count: data.filter((item) => (item.status_validasi || "Menunggu Validasi") === "Menunggu Validasi").length,
    },
    {
      key: "Disetujui" as StatusFilter,
      label: "Disetujui",
      count: data.filter((item) => item.status_validasi === "Disetujui").length,
    },
    {
      key: "Ditolak" as StatusFilter,
      label: "Ditolak",
      count: data.filter((item) => item.status_validasi === "Ditolak").length,
    },
  ];

  const columns: Columns<LaporanData>[] = [
    {
      fieldId: "no",
      label: "NO",
      render: (_, __, ___, rowIndex) => (
        <div className="w-full text-left pl-2">
          <span className="font-normal text-base text-black">
            {(currentPage - 1) * itemsPerPage + (rowIndex || 0) + 1}
          </span>
        </div>
      ),
    },
    {
      fieldId: "nama_standar",
      label: "NAMA STANDAR",
      render: (item) => (
        <div className="text-left">
          <span className="font-normal text-base text-black">{item.nama_standar}</span>
        </div>
      ),
    },
    {
      fieldId: "biaya",
      label: "BIAYA",
      render: (item) => {
        const formatted = formatBiaya(item.biaya_tarif);
        return (
            <div className="text-left">
                <span className="font-normal text-base text-black">{formatted}</span>
            </div>
        );
      },
    },
    {
      fieldId: "status_validasi",
      label: "STATUS VALIDASI",
      className: "w-[1%] whitespace-nowrap",
      render: (item) => {
        let color = "", icon = null;
        const status = item.status_validasi || "Menunggu Validasi";

        switch (status) {
          case "Disetujui":
            color = "inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold border bg-emerald-300 text-emerald-900 border-emerald-200";
            icon = <CheckCircle className="w-3.5 h-3.5 mr-1.5" />;
            break;
          case "Ditolak":
            color = "inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold border bg-red-300 text-red-900 border-red-200";
            icon = <AlertCircle className="w-3.5 h-3.5 mr-1.5" />;
            break;
          default:
            color = "inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold border bg-amber-300 text-amber-900 border-amber-200";
            icon = <Clock className="w-3.5 h-3.5 mr-1.5" />;
            break;
        }

        return (
          <div className="flex justify-start w-full">
            <span className={color}>
              {icon} {status}
            </span>
          </div>
        );
      },
    },
    {
      fieldId: "aksi",
      label: "AKSI",
      className: "w-[1%] whitespace-nowrap",
      render: (item) => {
        return (
          <div className="flex items-center justify-start gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/opd/dashboard/Standar-laporan/detail/${item.id_jenis_pelayanan}`)}
              className="px-3.5 py-1.5 h-9 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border border-gray-300 transition-all shadow-sm flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" /> Detail
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDownloadPDF(item)}
              className="px-3.5 py-1.5 h-9 text-[13px] font-semibold rounded-md border-none shadow-md transition-all flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 hover:shadow-lg hover:-translate-y-0.5 text-white cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Unduh
            </Button>
          </div>
        );
      },
    },
  ];

  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) return `Tidak ditemukan standar pelayanan dengan nama "${searchQuery}".`;
    if (!dateFrom) return "Pilih Tanggal pada menu atas untuk melihat laporan.";
    if (filterStatus && filteredData.length === 0) return `Tidak ada standar pelayanan dengan status "${filterStatus}" untuk periode ini.`;
    return "Tidak ada data standar pelayanan untuk periode ini.";
  }, [filterStatus, searchQuery, filteredData.length, dateFrom]);

  return (
    <div className="p-2 min-h-screen w-full">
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
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">Laporan Standar</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* DATE CONTROL (Tanpa Tombol Aktifkan) */}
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
                    <Calendar mode="single" selected={dateFrom} onSelect={(date) => handleDateSelect('from', date)} autoFocus locale={id} captionLayout="dropdown" startMonth={minDate} endMonth={maxDate} />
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
                    <Calendar mode="single" selected={dateTo} onSelect={(date) => handleDateSelect('to', date)} autoFocus locale={id} captionLayout="dropdown" startMonth={minDate} endMonth={maxDate} disabled={(date) => dateFrom ? date < dateFrom : false} />
                  </PopoverContent>
                </Popover>
            </div>
        </div>
      </div>

      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">Standar Laporan Pengajuan</h1>
        <p className="text-gray-500 max-w-2xl mx-auto text-lg">Berikut adalah daftar semua standar pelayanan berdasarkan Range OPD yang dipilih.</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
              <div className="relative w-full sm:w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input type="text" placeholder="Cari laporan..." className="pl-10 h-10 w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-100 transition-all rounded-md" value={searchQuery} onChange={handleSearchChange} />
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-100 transition-all min-w-[160px] justify-between">
                      <span className={`font-medium ${getStatusColor(filterStatus)}`}>{filterStatus || "Semua Status"}</span>
                      <ChevronDown className="w-4 h-4 text-gray-500" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64" align="end">
                    {statusOptions.map((filter) => (
                      <DropdownMenuItem key={filter.label} onClick={() => handleStatusChange(filter.key)} className={`flex items-center justify-between py-3 px-4 cursor-pointer transition-colors ${filterStatus === filter.key ? `bg-gray-50 border-l-4 ${getStatusBorderColor(filter.key)}` : "hover:bg-gray-50"}`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${getStatusDotColor(filter.key)}`} />
                          <span className={`font-medium ${getStatusColor(filter.key)}`}>{filter.label}</span>
                        </div>
                        <span className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded-full font-medium">{filter.count}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <LayoutEffect className="rounded-lg border border-gray-100 overflow-hidden" isInviewState={{ trueState: "opacity-100 scale-100 translate-y-0", falseState: "opacity-0 scale-95 translate-y-5" }}>
              {isManualLoading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-3">
                  <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin blur-[0.5px]"></div>
                  <p className="text-gray-500 font-medium">Memuat data...</p>
                </div>
              ) : (
                <Table<LaporanData> data={currentItems} totalDataCount={filteredData.length} columns={columns} isLoading={isLoading} emptyMessage={emptyMessage} currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} itemsPerPage={itemsPerPage} />
              )}
            </LayoutEffect>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}