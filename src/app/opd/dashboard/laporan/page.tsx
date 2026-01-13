"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";
import toast, { Toaster } from "react-hot-toast";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { useLayananStore } from "@/types/layananStore";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { DateRange } from "react-day-picker";

// Icons
import {
  FileText,
  CheckCircle,
  AlertCircle,
  Clock,
  Search,
  House,
  ChevronDown,
  Download,
  Building2,
  Globe,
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
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/app/ui/breadcrumb";

import { Table, type Columns } from "@/components/table/table";
import { JenisPelayanan } from "@/types/layanan";
import { motion } from "framer-motion";
import LayoutEffect from "@/app/LayoutEffect"

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

interface UserCookie {
  id: number;
  id_opd: number;
}

interface MasterOpdDetail {
  id: number;
  nama_perangkat_daerah: string;
  alamat_kantor: string;
  alamat_website: string;
  nomor_telepon: string;
  email?: string;
  kode_pos?: string; // Kalau ada
}
// Update Type Data (Sesuaikan dengan response JSON dari backend)
type LaporanData = JenisPelayanan & {
  validator_nama?: string | null;
  // Field ini yang menyimpan path gambar di database
  sistem_mekanisme_prosedur_path?: string | null; 
  gambar_alur_path?: string | null; 
};

type StatusFilter = "Disetujui" | "Ditolak" | "Menunggu Validasi" | null;
type TipeFilter = "Internal" | "Eksternal" | null; 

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
  
  const { isTableVisible, selectedDate, selectedOpd } = useLayananStore();

  const [data, setData] = useState<LaporanData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  const [filterTipe, setFilterTipe] = useState<TipeFilter>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const [isManualLoading, setIsManualLoading] = useState<boolean>(false);

  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  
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

  const handleTipeChange = (tipe: TipeFilter) => {
    setIsManualLoading(true);
    setFilterTipe(tipe);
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

  // [FETCH DATA]
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const userInfoCookie = Cookies.get("user_info");

      if (!userInfoCookie) {
        setData([]);
        setIsLoading(false);
        return;
      }

      if (!isTableVisible || !selectedDate) {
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

          const range = selectedDate as unknown as DateRange | undefined;

          // Jika range belum dipilih, kosongkan data
          if (!range || !range.from) {
            setData([]);
            setIsLoading(false);
            return;
          }

          // Set batas awal (00:00:00)
          const startDate = new Date(range.from);
          startDate.setHours(0, 0, 0, 0);

          // Set batas akhir (23:59:59)
          // Jika user cuma klik 1 tanggal (to kosong), maka endDate = startDate
          const endDate = range.to ? new Date(range.to) : new Date(startDate);
          endDate.setHours(23, 59, 59, 999);

          const dateFiltered = processed.filter((item) => {
            const itemDate = new Date(item.created_at);
            // Cek apakah tanggal item berada DI ANTARA start & end
            return itemDate >= startDate && itemDate <= endDate;
          });

          // LOGIKA SORTING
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
  }, [isTableVisible, selectedDate]);

  // [FILTERING]
  const filteredData = useMemo(() => {
    let result = data;

    if (filterStatus) {
      result = result.filter((item) => {
        const status = item.status_validasi || "Menunggu Validasi";
        return status === filterStatus;
      });
    }

    if (filterTipe) {
      result = result.filter((item) => {
        const tipe = item.identifikasi_layanan || "Eksternal"; 
        return tipe === filterTipe;
      });
    }

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter((item) =>
        item.nama_standar?.toLowerCase().includes(lowerQuery)
      );
    }

    return result;
  }, [data, filterStatus, filterTipe, searchQuery]);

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
  }, [searchQuery, filterStatus, filterTipe]);

  // [PDF DOWNLOAD LOGIC]
  const handleDownloadPDF = async (item: LaporanData) => {
    const toastId = toast.loading("Mengambil data Kop Surat...");

    try {
      // ---------------------------------------------------------
      // 1. TARIK DATA DARI MASTER DATA (BERDASARKAN NAMA OPD)
      // ---------------------------------------------------------
      let masterOpd: MasterOpdDetail | null = null;
      
      if (selectedOpd?.nama_opd) {
        try {
          // Panggil API detail yang sudah kita buat di backend
          // Gunakan 'nama' dari selectedOpd untuk mencari di tabel master_opd
          const resp = await axios.get<{ data: MasterOpdDetail }>(
            `${apiUrl}/master-opd/detail?nama=${encodeURIComponent(selectedOpd.nama_opd)}`,
            { withCredentials: true }
          );
          
          if (resp.data?.data) {
            masterOpd = resp.data.data;
          }
        } catch (error) {
          console.warn("Master data tidak ditemukan, menggunakan data default.", error);
        }
      }

      toast.loading("Membuat PDF...", { id: toastId });

      // ---------------------------------------------------------
      // 2. SETUP PDF & LAYOUT KOP SURAT
      // ---------------------------------------------------------
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20; 
      const startY = 10;

      // --- A. LOGO (Kiri) ---
      const logoWidth = 22; 
      let logoHeight = 25;

      try {
          const logoUrl = '/bpd/madiun.png'; // Pastikan file ini ada di folder public/bpd/
          const response = await fetch(logoUrl);
          if (response.ok) {
              const logoBlob = await response.blob();
              const logoBase64 = await new Promise<string>((resolve, reject) => {
                  const reader = new FileReader();
                  reader.onloadend = () => resolve(reader.result as string);
                  reader.onerror = reject;
                  reader.readAsDataURL(logoBlob);
              });

              const imgProps = doc.getImageProperties(logoBase64);
              logoHeight = (imgProps.height * logoWidth) / imgProps.width;
              doc.addImage(logoBase64, "PNG", margin, startY, logoWidth, logoHeight); 
          }
      } catch (err) {
          console.error("Gagal load logo:", err);
      }

      // --- B. TEKS KOP SURAT (Tengah) - DATA DARI MASTER DATA ---
      doc.setFont("times", "normal");
      const centerX = pageWidth / 2;
      // Geser teks sedikit ke kanan agar seimbang dengan logo
      // Atau biarkan benar-benar tengah halaman (centerX)
      
      // Baris 1: PEMERINTAH KOTA MADIUN
      doc.setFontSize(14);
      doc.text("PEMERINTAH KOTA MADIUN", centerX, startY + 6, { align: "center" });

      // Baris 2: NAMA PERANGKAT DAERAH (Dari Master Data)
      doc.setFont("times", "bold");
      doc.setFontSize(16);
      
      // Logika: Jika ada di Master Data pakai itu, jika tidak pakai nama dari Login
      const namaDinas = masterOpd?.nama_perangkat_daerah 
        ? masterOpd.nama_perangkat_daerah.toUpperCase() 
        : (selectedOpd?.nama_opd?.toUpperCase() || "DINAS TERKAIT");
      
      // Split teks jika terlalu panjang
      const splitNama = doc.splitTextToSize(namaDinas, pageWidth - (margin * 2) - 30);
      doc.text(splitNama, centerX, startY + 13, { align: "center" });

      // Baris 3: ALAMAT KANTOR (Dari Master Data)
      // Hitung posisi Y berdasarkan panjang judul dinas
      const textAfterTitleY = startY + 13 + (splitNama.length * 7); 
      
      doc.setFont("times", "normal");
      doc.setFontSize(10);
      
      const alamat = masterOpd?.alamat_kantor || "Alamat belum dilengkapi di Master Data";
      doc.text(alamat, centerX, textAfterTitleY, { align: "center" });

      // Baris 4: KONTAK (Telp & Website)
      const telp = masterOpd?.nomor_telepon ? `Telp. ${masterOpd.nomor_telepon}` : "";
      const web = masterOpd?.alamat_website || "";
      
      // Gabung string kontak
      let kontakLine = "Kota Madiun - Jawa Timur"; // Default suffix
      if (telp || web) {
         kontakLine = "";
         if (telp) kontakLine += telp;
         if (web) kontakLine += (kontakLine ? " | " : "") + web;
      }
      
      doc.text(kontakLine, centerX, textAfterTitleY + 5, { align: "center" });

      // --- C. GARIS PEMISAH (Double Line) ---
      const lineY = textAfterTitleY + 10;
      doc.setLineWidth(0.5);
      doc.line(margin, lineY, pageWidth - margin, lineY); // Garis tipis
      doc.setLineWidth(1.5);
      doc.line(margin, lineY + 1.5, pageWidth - margin, lineY + 1.5); // Garis tebal

      // ---------------------------------------------------------
      // 3. ISI LAPORAN (DATA STANDAR PELAYANAN)
      // ---------------------------------------------------------
      const contentStartY = lineY + 15;

      // Judul Laporan
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("STANDAR PELAYANAN PUBLIK", centerX, contentStartY, { align: "center" });
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`(Jenis Layanan: ${item.identifikasi_layanan || "Eksternal"})`, centerX, contentStartY + 5, { align: "center" });

      // Format Rupiah
      const formattedBiaya =
        item.biaya_tarif && item.biaya_tarif !== "Gratis"
          ? `Rp ${Number(item.biaya_tarif.replace(/[^0-9]/g, "")).toLocaleString("id-ID")}`
          : item.biaya_tarif || "Gratis";

      // Tabel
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
        headStyles: {
          fillColor: [255, 255, 255],
          textColor: 0,
          fontStyle: "bold",
          halign: "center",
          valign: "middle",
          lineWidth: 0.1,
          lineColor: [0, 0, 0]
        },
        styles: {
          textColor: 0,
          fontSize: 10,
          cellPadding: 3,
          lineWidth: 0.1,
          lineColor: [0, 0, 0],
          valign: "top",
          fontStyle: "normal"
        },
        columnStyles: {
          0: { halign: "center", cellWidth: 15 },
          1: { cellWidth: 50 },
        },
      });

      // ---------------------------------------------------------
      // 4. LAMPIRAN (GAMBAR/ALUR)
      // ---------------------------------------------------------
      const imagePath = item.gambar_alur_path || item.sistem_mekanisme_prosedur_path;

      if (imagePath) {
        doc.addPage();
        let currentY = 20;

        // Kop Kecil di Halaman Lampiran (Opsional, biar rapi)
        doc.setFont("times", "italic");
        doc.setFontSize(9);
        doc.text(`Lampiran - ${namaDinas}`, margin, 15);
        doc.line(margin, 17, pageWidth - margin, 17);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("Lampiran: Alur Pelayanan", centerX, currentY + 10, { align: "center" });
        currentY += 20;

        try {
          let imgUrl = imagePath;
          if (!imgUrl.startsWith("http")) {
            const baseUrl = apiUrl.replace(/\/api\/?$/, ""); 
            const fileName = imagePath.split(/[/\\]/).pop(); 
            imgUrl = `${baseUrl}/uploads/${fileName}`;
          }

          const response = await fetch(imgUrl, { 
            mode: 'cors',
            headers: { "Bypass-Tunnel-Reminder": "true" } 
          });

          if (!response.ok) throw new Error("Gagal fetch file");
          const blob = await response.blob();

          if (blob.type.startsWith("image/")) {
            const base64Img = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });

            const imgProps = doc.getImageProperties(base64Img);
            const maxW = pageWidth - (margin * 2);
            const maxH = 200; 
            const imgRatio = imgProps.width / imgProps.height;
            const pageRatio = maxW / maxH;

            let finalW, finalH;
            if (imgRatio > pageRatio) {
              finalW = maxW;
              finalH = finalW / imgRatio;
            } else {
              finalH = maxH;
              finalW = finalH * imgRatio;
            }

            const xPos = (pageWidth - finalW) / 2;
            doc.addImage(base64Img, blob.type.includes("png") ? "PNG" : "JPEG", xPos, currentY, finalW, finalH);
            
          } else if (blob.type === "application/pdf") {
            doc.setFont("helvetica", "normal");
            doc.setFontSize(11);
            doc.setTextColor(60, 60, 60);
            doc.text("Lampiran tersedia dalam format PDF.", centerX, currentY + 15, { align: "center" });
            doc.text("Silakan lihat melalui tombol 'Detail' di aplikasi.", centerX, currentY + 23, { align: "center" });
          }
        } catch (err) {
          console.error("Gagal muat lampiran:", err);
        }
      }

      const cleanName = item.nama_standar.replace(/[^a-zA-Z0-9]/g, "_");
      doc.save(`Laporan_${cleanName}.pdf`);

      toast.success("PDF berhasil diunduh!", { id: toastId });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Gagal membuat PDF", { id: toastId });
    }
  };

  const statusOptions = [
    { key: null as StatusFilter, label: "Semua Status", count: data.length },
    {
      key: "Menunggu Validasi" as StatusFilter,
      label: "Menunggu Validasi",
      count: data.filter(
        (item) =>
          (item.status_validasi || "Menunggu Validasi") === "Menunggu Validasi"
      ).length,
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

  const tipeOptions = [
    { key: null as TipeFilter, label: "Semua Tipe", count: data.length },
    { key: "Internal" as TipeFilter, label: "Internal", count: data.filter((item) => item.identifikasi_layanan === "Internal").length, },
    { key: "Eksternal" as TipeFilter, label: "Eksternal", count: data.filter((item) => (item.identifikasi_layanan || "Eksternal") === "Eksternal").length, },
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
          <span className="font-normal text-base text-black">
            {item.nama_standar}
          </span>
        </div>
      ),
    },
    {
      fieldId: "biaya",
      label: "BIAYA",
      render: (item) => {
        const b = item.biaya_tarif?.toString().trim() ?? "";
        return (
            <div className="text-left">
                {(() => {
                    if (!b || /^gratis$/i.test(b)) {
                        return <span className="font-normal text-base text-black">Gratis</span>;
                    }
                    const numeric = Number(b.replace(/[^\d.-]/g, ""));
                    if (numeric === 0) {
                        return <span className="font-normal text-base text-black">Gratis</span>;
                    }
                    if (!isNaN(numeric)) {
                        return (
                            <span className="font-normal text-base text-black">
                            {new Intl.NumberFormat("id-ID", {
                                style: "currency",
                                currency: "IDR",
                                minimumFractionDigits: 0,
                                maximumFractionDigits: 0,
                            }).format(numeric)}
                            </span>
                        );
                    }
                    return <span className="font-normal text-base text-black">{b}</span>;
                })()}
            </div>
        );
      },
    },
    {
      fieldId: "status_validasi",
      label: "STATUS VALIDASI",
      // [FIX] Fit content (mentok ke isi)
      className: "w-[1%] whitespace-nowrap",
      render: (item) => {
        let color = "",
          icon = null;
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
            <span
              className={`inline-flex items-center px-3 py-1.5 rounded-md text-xs font-normal border ${color}`}
            >
              {icon} {status}
            </span>
          </div>
        );
      },
    },
    {
      fieldId: "identifikasi_layanan",
      label: "TIPE LAYANAN",
      // [FIX] Fit content (mentok ke isi)
      className: "w-[1%] whitespace-nowrap",
      render: (item) => {
        const tipe = item.identifikasi_layanan || "Eksternal";
        const isInternal = tipe === "Internal";
        
        return (
          <div className="flex justify-start w-full">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border
              ${isInternal 
                ? "bg-purple-100 text-purple-700 border-purple-200" 
                : "bg-blue-100 text-blue-700 border-blue-200"
              }`}
            >
              {isInternal 
                ? <Building2 className="w-3 h-3 mr-1.5" /> 
                : <Globe className="w-3 h-3 mr-1.5" />
              }
              {tipe}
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
        // 1. Cek statusnya dulu
        const isApproved = item.status_validasi === "Disetujui";

        return (
          <div className="flex items-center justify-start gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                router.push(
                  `/opd/dashboard/laporan/detail/${item.id_jenis_pelayanan}`
                )
              }
              className="px-3.5 py-1.5 h-9 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border border-gray-300 transition-all shadow-sm flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              Detail
            </Button>

            {/* Tombol Unduh SELALU AKTIF */}
            <Button
              variant="outline"
              size="sm"
              // Hapus disabled={!isApproved}
              onClick={() => handleDownloadPDF(item)} // Langsung panggil fungsi
              className="px-3.5 py-1.5 h-9 text-[13px] font-semibold rounded-md border-none shadow-md transition-all flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 hover:shadow-lg hover:-translate-y-0.5 text-white cursor-pointer"
              title="Download PDF Laporan"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh
            </Button>
          </div>
        );
      },
    },
  ];

  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) {
      return `Tidak ditemukan standar pelayanan dengan nama "${searchQuery}".`;
    }
    if (!isTableVisible) {
      return "Pilih Tanggal pada menu atas, dan klik tombol Aktifkan untuk melihat laporan.";
    }
    
    if (filterStatus || filterTipe) {
      return "Tidak ada data yang cocok dengan filter yang dipilih.";
    }

    return "Tidak ada data standar pelayanan untuk periode ini.";
  }, [filterStatus, filterTipe, searchQuery, filteredData.length, isTableVisible]);

  return (
    <div className="p-2 min-h-screen w-full">
      <Toaster position="top-center" />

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
                Laporan
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">
          Laporan Standar Pelayanan
        </h1>
        <p className="text-gray-500 max-w-2xl mx-auto text-lg">
          Berikut adalah daftar semua standar pelayanan berdasarkan Periode OPD
          yang dipilih.
        </p>
      </div>

    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card className="rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-white">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
            <div className="relative w-full sm:w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Cari laporan..."
                className="pl-10 h-10 w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-100 transition-all rounded-md disabled:cursor-not-allowed disabled:pointer-events-auto"
                value={searchQuery}
                onChange={handleSearchChange}
                disabled={!isTableVisible}
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
              <DropdownMenu
              open={isTableVisible ? undefined : false}>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    disabled={!isTableVisible}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-100 hover:text-gray-800 transition-all min-w-[150px] justify-between disabled:cursor-not-allowed disabled:pointer-events-auto disabled:opacity-50"
                  >
                    <span className="font-medium">
                      {filterTipe || "Semua Tipe"}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent className="w-56" align="end">
                  {tipeOptions.map((option) => (
                    <DropdownMenuItem
                      key={option.label}
                      onClick={() => handleTipeChange(option.key)}
                      className={`flex items-center justify-between py-2 px-3 cursor-pointer transition-colors ${
                        filterTipe === option.key ? "bg-blue-50 text-blue-700" : "hover:bg-gray-50"
                      }`}
                    >
                      <span className="font-medium">{option.label}</span>
                      <span className="px-2 py-0.5 text-xs bg-gray-200 text-gray-700 rounded-full font-medium">
                        {option.count}
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu
              open={isTableVisible ? undefined : false}
              >
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    disabled={!isTableVisible}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-100 transition-all min-w-[160px] justify-between disabled:cursor-not-allowed disabled:pointer-events-auto disabled:opacity-50"
                  >
                    <span
                      className={`font-medium ${getStatusColor(filterStatus)}`}
                    >
                      {filterStatus || "Semua Status"}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-500" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent className="w-64" align="end">
                  {statusOptions.map((filter) => (
                    <DropdownMenuItem
                      key={filter.label}
                      onClick={() => handleStatusChange(filter.key)}
                      className={`flex items-center justify-between py-3 px-4 cursor-pointer transition-colors ${
                        filterStatus === filter.key
                          ? `bg-gray-50 border-l-4 ${getStatusBorderColor(filter.key)}`
                          : "hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-2 h-2 rounded-full ${getStatusDotColor(
                            filter.key
                          )}`}
                        />
                        <span
                          className={`font-medium ${getStatusColor(
                            filter.key
                          )}`}
                        >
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

          <LayoutEffect 
            className="rounded-lg border border-gray-100 overflow-hidden"
            isInviewState={{
              trueState: "opacity-100 scale-100 translate-y-0",
              falseState: "opacity-0 scale-95 translate-y-5" // Sedikit custom agar tidak terlalu 'lompat'
            }}
          >
            {isManualLoading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-3">
                <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin blur-[0.5px]"></div>
                <p className="text-gray-500 font-medium">Memuat data...</p>
              </div>
            ) : (
              <Table<LaporanData>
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
            )}
          </LayoutEffect>
        </CardContent>
      </Card>
    </motion.div>
    </div>
  );
}