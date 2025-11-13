"use client";

import React, { useEffect, useState, useMemo } from "react";
import { Table, Columns } from "@/components/table/table";
import { AlertNotification, AlertQuestion } from "@/app/ui/Alert";
import { JenisPelayanan, OPD } from "@/types/layanan";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/app/ui/card";
import {
  FileText,
  Download,
  CheckCircle,
  AlertCircle,
  Clock,
  FilterIcon, // <-- [BARU] Import ikon untuk tombol filter
} from "lucide-react";

// [BARU] Import DropdownMenu
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/app/ui/dropdown-menu"; // <-- Pastikan path ini benar (app/ui)

import { Button } from "@/app/ui/button"; // <-- [BARU] Import Button (untuk trigger)
import { useRouter } from "next/navigation";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import Cookies from "js-cookie";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

interface UserCookie {
  id: number;
  id_opd: number;
}

type LaporanData = JenisPelayanan & {
  validator_nama?: string | null;
};

// Tipe untuk state filter
type StatusFilter = "Disetujui" | "Ditolak" | "Menunggu Validasi" | null;

// [BARU] Fungsi helper untuk menampilkan label filter yang aktif
const getFilterLabel = (status: StatusFilter) => {
  switch (status) {
    case "Disetujui":
      return "Status: Diterima";
    case "Ditolak":
      return "Status: Ditolak";
    case "Menunggu Validasi":
      return "Status: Menunggu Validasi";
    default:
      return "Filter Status: Semua";
  }
};

// Component
export default function LaporanPage() {
  const router = useRouter();
  const [data, setData] = useState<LaporanData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedOpd, setSelectedOpd] = useState<OPD | null>(null);
  
  // State untuk melacak filter yang aktif
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);

  // ... (useEffect untuk loader awal tidak berubah) ...
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // ... (useEffect untuk fetch data tidak berubah) ...
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const userInfoCookie = Cookies.get("user_info");
      if (!userInfoCookie) {
        toast.error("Sesi tidak ditemukan. Silakan login kembali.");
        setData([]);
        setIsLoading(false);
        return;
      }
      try {
        const parsed = JSON.parse(userInfoCookie) as UserCookie;
        const opdId = parsed?.id_opd;
        if (!opdId) {
          toast.error("ID OPD tidak ditemukan dalam sesi Anda.");
          setData([]);
          setIsLoading(false);
          return;
        }
        await new Promise((r) => setTimeout(r, 500));
        const resp = await axios.get<{ data: JenisPelayanan[] }>(
          `${apiUrl}/standar-pelayanan/opd/${encodeURIComponent(
            String(opdId)
          )}`,
          { withCredentials: true }
        );
        if (resp.data && Array.isArray(resp.data.data)) {
          const processed: LaporanData[] = resp.data.data.map((it) => ({
            ...it,
            validator_nama: (it as any).validator_pemda?.nama || null,
          }));
          const sortedData = processed.sort((a, b) => {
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
        toast.error("Gagal memuat data standar pelayanan.");
        setData([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Memfilter data berdasarkan state filterStatus
  const filteredData = useMemo(() => {
    if (!filterStatus) {
      return data; // Kembalikan semua data jika filter null
    }
    return data.filter(item => {
      const status = item.status_validasi || "Menunggu Validasi";
      return status === filterStatus;
    });
  }, [data, filterStatus]); // Hanya hitung ulang jika data atau filter berubah

  // ... (fungsi handleDownloadPDF tidak berubah) ...
  const handleDownloadPDF = async (item: LaporanData, opd: OPD) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("PEMERINTAH KOTA MADIUN", pageWidth / 2, 15, { align: "center" });
    doc.text("BAPPEDA", pageWidth / 2, 21, { align: "center" }); 
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Jl. Pahlawan No. 1", pageWidth / 2, 27, { align: "center" }); 
    doc.text("MADIUN", pageWidth / 2, 32, { align: "center" });
    doc.line(15, 35, pageWidth - 15, 35);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("TENTANG", pageWidth / 2, 45, { align: "center" }); 
    doc.text("STANDAR PELAYANAN", pageWidth / 2, 51, { align: "center" });
    doc.text("PADA BAPPEDA", pageWidth / 2, 57, { 
      align: "center",
    });
    doc.text("KOTA MADIUN", pageWidth / 2, 63, { align: "center" }); 
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("STANDAR PELAYANAN", pageWidth / 2, 77, { align: "center" }); 
    const startYJenis = 84; 
    const margin = 15;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    const labelJenis = "1. Jenis Pelayanan:";
    const labelWidth = doc.getTextWidth(labelJenis);
    doc.text(labelJenis, margin, startYJenis);
    const isiJenis = item.nama_standar || "—";
    const isiStartX = margin + labelWidth + 2;
    const isiMaxWidth = pageWidth - isiStartX - margin;
    const isiLines = doc.splitTextToSize(isiJenis, isiMaxWidth);
    doc.text(isiLines, isiStartX, startYJenis);
    const textHeight =
      isiLines.length * (doc.getLineHeight() / doc.internal.scaleFactor);
    const tableStartY = startYJenis + textHeight + 5;
    let imageDataUrl: string | null = null;
    if (item.gambar_alur_path) {
      const fileName = item.gambar_alur_path.split("/").pop() ?? "";
      const isImage = /\.(jpe?g|png|gif|webp)$/i.test(fileName);
      if (isImage) {
        const imageUrl = `${apiUrl}/uploads/${fileName}`;
        try {
          const response = await fetch(imageUrl);
          const blob = await response.blob();
          imageDataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        } catch (error) {
          console.error("Gagal memuat gambar:", error);
        }
      } else {
        console.warn("File di 'gambar_alur_path' bukan gambar:", fileName);
      }
    }
    const body = [
      ["1.", "Dasar Hukum", item.dasar_hukum ?? "-"],
      ["2.", "Persyaratan", item.persyaratan ?? "-"],
      ["3.", "Sistem, Mekanisme, dan Prosedur", "Yang terlampir"],
      ["4.", "Waktu Pelayanan", item.waktu_pelayanan ?? "-"],
      ["5.", "Biaya / Tarif", item.biaya_tarif || "Gratis"],
      ["6.", "Produk Pelayanan", item.produk_pelayanan ?? "-"],
      ["7.", "Fasilitas", item.fasilitas ?? "-"],
      ["8.", "Kompetensi Pelaksana", item.kompetensi_pelaksana ?? "-"],
      ["9.", "Pengawasan Internal", item.pengawasan_internal ?? "-"],
      ["10.", "Jumlah Pelaksana", `${item.jumlah_pelaksana || 0} orang`],
      ["11.", "Jaminan Pelayanan", item.jaminan_pelayanan ?? "-"],
      ["12.", "Saran dan Masukan", item.saran_dan_masukan ?? "-"],
      ["13.", "Jaminan Keamanan", item.jaminan_keamanan ?? "-"],
      ["14.", "Evaluasi Kinerja", item.evaluasi_kinerja ?? "-"],
    ];
    autoTable(doc, {
      startY: tableStartY,
      head: [["No.", "Komponen", "Uraian"]],
      body,
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: 10,
        lineWidth: 0.25,
        cellPadding: 3,
        lineColor: [0, 0, 0],
        textColor: [0, 0, 0]
      },
      headStyles: {
        fillColor: false,
        textColor: [0, 0, 0],
        fontStyle: "bold",
        halign: 'center'
      },
      columnStyles: {
        0: { cellWidth: 15, halign: "center" },
        1: { cellWidth: 45 },
        2: { cellWidth: "auto" },
      },
    });
    if (imageDataUrl) {
      console.log("Cek imageDataUrl:", imageDataUrl.substring(0, 50));
      const finalY =
        (doc as any).lastAutoTable?.finalY !== undefined
          ? (doc as any).lastAutoTable.finalY
          : tableStartY + 10; 
      const imgProps = doc.getImageProperties(imageDataUrl);
      const imgWidth = pageWidth - 40; 
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width;
      const labelPadding = 5; 
      const labelHeight = 5; 
      let imgY = finalY + 15; 
      if (imgY + imgHeight + labelPadding + labelHeight > pageHeight - 20) {
        doc.addPage();
        imgY = 20; 
      }
      doc.addImage(imageDataUrl, "JPEG", 20, imgY, imgWidth, imgHeight);
      const labelY = imgY + imgHeight + labelPadding + 3; 
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Gambar 1.", pageWidth / 2, labelY, { align: "center" });
    }
    const fileName = `${opd.nama_opd}_${item.nama_standar || "standar"}`
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase();
    doc.save(`SPP_${fileName}.pdf`);
  };

  // ... (definisi columns tidak berubah) ...
  const columns: Columns<LaporanData>[] = [
    {
      fieldId: "no",
      label: "No",
      render: (_, __, ___, rowIndex) => (
        <div className="w-full text-center">
          <span className="font-medium text-base text-gray-700 px-2">
            {(rowIndex ?? 0) + 1}
          </span>
        </div>
      ),
    },
    { fieldId: "nama_standar", label: "Nama Standar" },
    {
      fieldId: "biaya",
      label: "Biaya",
      render: (item) => {
        const b = item.biaya_tarif?.toString().trim() ?? "";
        if (!b || /^gratis$/i.test(b)) return "";
        const numeric = Number(b.replace(/[^\d.-]/g, ""));
        if (!isNaN(numeric)) {
          return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
          }).format(numeric);
        }
        return b;
      },
    },
    {
      fieldId: "status_validasi",
      label: "Status Validasi",
      render: (item) => {
        let color = "",
          icon = null,
          label = item.status_validasi || "Menunggu Validasi";
        switch (item.status_validasi) {
          case "Disetujui":
            color = "bg-emerald-100 text-emerald-800";
            icon = <CheckCircle className="w-4 h-4 mr-1" />;
            break;
          case "Ditolak":
            color = "bg-red-100 text-red-800";
            icon = <AlertCircle className="w-4 h-4 mr-1" />;
            break;
          default:
            color = "bg-amber-100 text-amber-800";
            icon = <Clock className="w-4 h-4 mr-1" />;
            break;
        }
        return (
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border border-current ${color}`}
          >
            {icon} {label}
          </span>
        );
      },
    },
    {
      fieldId: "aksi",
      label: "Aksi",
      render: (item) => {
        return (
          <div className="flex flex-wrap items-center gap-2 w-[220px] justify-center">
            <button
              onClick={() =>
                router.push(
                  `/opd/dashboard/laporan/detail/${item.id_jenis_pelayanan}`
                )
              }
              className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border transition-all shadow-sm"
            >
              <FileText className="w-4 h-4 inline-block mr-1" />
              Detail
            </button>
            <button
              onClick={async () => {
                if (!selectedOpd) {
                  AlertNotification( "Gagal", "Data OPD belum siap. Coba lagi nanti.", "error", 2000, false );
                  return;
                }
                const result = await AlertQuestion(
                  "Konfirmasi Download",
                  `Apakah kamu yakin ingin mengunduh PDF untuk standar "${item.nama_standar}"?`,
                  "question",
                  "Ya, Unduh",
                  "Batal"
                );
                if (result.isConfirmed) {
                  try {
                    await handleDownloadPDF(item, selectedOpd);
                    AlertNotification( "Berhasil", "File PDF berhasil diunduh.", "success", 2000, false );
                  } catch (error) {
                    console.error("Gagal generate PDF:", error);
                    AlertNotification( "Gagal", "Terjadi kesalahan saat membuat PDF.", "error", 2500, false );
                  }
                }
              }}
              className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md text-white bg-gradient-to-r from-blue-900 to-blue-500 hover:from-blue-700 hover:to-blue-400 transition-all"
            >
              <Download className="w-4 h-4 inline-block mr-1" />
              Download
            </button>
          </div>
        );
      },
    },
  ];

  // ... (useEffect untuk fetchOpd tidak berubah) ...
  useEffect(() => {
    const fetchOpd = async () => {
      try {
        const userInfoCookie = Cookies.get("user_info");
        if (!userInfoCookie) return;
        const parsed = JSON.parse(userInfoCookie) as UserCookie;
        const opdId = parsed?.id_opd;
        if (!opdId) return;
        const resp = await axios.get<{ data: OPD }>(
          `${apiUrl}/opd/${encodeURIComponent(String(opdId))}`,
          { withCredentials: true }
        );
        if (resp.data && resp.data.data) {
          setSelectedOpd(resp.data.data);
        }
      } catch (error) {
        console.error("Gagal memuat data OPD:", error);
      }
    };
    fetchOpd();
  }, []);

  // [BARU] Pesan dinamis untuk tabel kosong
  const emptyMessage = useMemo(() => {
    return filterStatus
      ? `Tidak ada data dengan status "${filterStatus}".`
      : "Tidak ada data standar pelayanan untuk OPD ini.";
  }, [filterStatus]);


  return (
    <div className="p-6 space-y-4">
      <Toaster position="top-center" />
      <Card className="rounded-lg shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            Manajemen Standar Pelayanan
          </CardTitle>
          <CardDescription className="text-gray-600">
            Daftar standar pelayanan OPD kamu — klik Detail untuk lihat,
            Download untuk simpan PDF.
          </CardDescription>
        </CardHeader>

        {/* ======================================================= */}
        {/* === BLOK INI TELAH DIUBAH TOTAL === */}
        {/* ======================================================= */}
        <CardContent>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
            <h2 className="text-xl font-semibold text-gray-800">
              Daftar Standar Pelayanan
            </h2>

            {/* [BARU] Tombol Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full sm:w-[220px] justify-between shadow-sm">
                  <span>{getFilterLabel(filterStatus)}</span>
                  <FilterIcon className="w-4 h-4 text-gray-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-full sm:w-[220px]" align="end">
                <DropdownMenuItem onClick={() => setFilterStatus(null)}>
                  Semua Status
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setFilterStatus("Menunggu Validasi")}>
                  <Clock className="w-4 h-4 mr-2 text-amber-500" />
                  Menunggu Validasi
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterStatus("Disetujui")}>
                  <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" />
                  Diterima
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterStatus("Ditolak")}>
                  <AlertCircle className="w-4 h-4 mr-2 text-red-500" />
                  Ditolak
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

          </div>

          <Table
            data={filteredData}  
            columns={columns}
            isLoading={isLoading}
            emptyMessage={emptyMessage}
          />
        </CardContent>
        {/* ======================================================= */}
        {/* === KODE BARU BERAKHIR DI SINI === */}
        {/* ======================================================= */}

      </Card>
    </div>
  );
}