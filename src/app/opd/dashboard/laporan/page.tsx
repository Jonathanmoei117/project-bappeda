"use client";

import React, { useEffect, useState } from "react";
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
import { FileText, Download, CheckCircle, AlertCircle, Clock } from "lucide-react";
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

// Component
export default function LaporanPage() {
  const router = useRouter();
  const [data, setData] = useState<LaporanData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedOpd, setSelectedOpd] = useState<OPD | null>(null);


  // small initial loader similar to contoh
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // fetch data berdasarkan cookie user_info -> id_opd
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      // ambil user_info dari cookie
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

        // optional short delay supaya spinner/UX terlihat (mirip contoh)
        await new Promise((r) => setTimeout(r, 500));

        const resp = await axios.get<{ data: JenisPelayanan[] }>(
          `${apiUrl}/standar-pelayanan/opd/${encodeURIComponent(String(opdId))}`,
          { withCredentials: true }
        );

        if (resp.data && Array.isArray(resp.data.data)) {
          const processed: LaporanData[] = resp.data.data.map((it) => ({
            ...it,
            validator_nama: (it as any).validator_pemda?.nama || null,
          }));
          setData(processed);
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

  // fungsi download PDF (sederhana, bisa diganti dgn versi lengkapmu)

  const handleDownloadPDF = async (item: LaporanData, opd: OPD) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // ===== HEADER =====
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("PEMERINTAH KOTA MADIUN", pageWidth / 2, 15, { align: "center" });
    doc.text(opd.nama_opd.toUpperCase(), pageWidth / 2, 21, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(opd.alamat_opd || "-", pageWidth / 2, 27, { align: "center" });
    doc.text("MADIUN", pageWidth / 2, 32, { align: "center" });
    doc.line(15, 35, pageWidth - 15, 35);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(`KEPUTUSAN KEPALA ${opd.nama_opd.toUpperCase()}`, pageWidth / 2, 45, { align: "center" });
    doc.text("KOTA MADIUN", pageWidth / 2, 51, { align: "center" });
    doc.text("NOMOR: 067/030 /401.111/2025", pageWidth / 2, 57, { align: "center" });
    doc.text("TENTANG", pageWidth / 2, 63, { align: "center" });
    doc.text("STANDAR PELAYANAN", pageWidth / 2, 69, { align: "center" });
    doc.text(`PADA ${opd.nama_opd.toUpperCase()}`, pageWidth / 2, 75, { align: "center" });
    doc.text("KOTA MADIUN", pageWidth / 2, 81, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("STANDAR PELAYANAN", pageWidth / 2, 95, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.text(item.nama_standar || "—", pageWidth / 2, 102, { align: "center" });

    // ===== MUAT GAMBAR =====
    let imageDataUrl: string | null = null;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

    if (item.sistem_mekanisme_prosedur_path) {
      const fileName = item.sistem_mekanisme_prosedur_path.split("/").pop() ?? "";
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
      }
    }

    // ===== DATA TABEL =====
    const body = [
      ["1.", "Dasar Hukum", item.dasar_hukum ?? "-"],
      ["2.", "Persyaratan", item.persyaratan ?? "-"],
      ["3.", "Sistem, Mekanisme, dan Prosedur", imageDataUrl ? "" : "-"],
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

    // ===== TABEL =====
    autoTable(doc, {
      startY: 110,
      head: [["No.", "Komponen", "Uraian"]],
      body,
      theme: "plain",
      styles: {
        font: "helvetica",
        fontSize: 10,
        lineWidth: 0.2,
        lineColor: [0, 0, 0],
        cellPadding: 3,
        valign: "middle",
      },
      headStyles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        lineWidth: 0.5,
        lineColor: [0, 0, 0],
        halign: "center",
        fontStyle: "bold",
      },
      columnStyles: {
        0: { cellWidth: 15, halign: "center" },
        1: { cellWidth: 45 },
        2: { cellWidth: 115 },
      },
      didParseCell: (data) => {
        if (data.row.index === 2 && data.column.index === 2 && imageDataUrl) {
          data.cell.styles.minCellHeight = 50;
        }
      },
      didDrawCell: (data) => {
        if (imageDataUrl && data.row.index === 2 && data.column.index === 2) {
          const cell = data.cell;
          const imgMaxWidth = cell.width - 6;
          const imgMaxHeight = 40;
          const imgWidth = Math.min(imgMaxWidth, 100);
          const imgHeight = Math.min(imgMaxHeight, imgWidth * 0.65);
          const x = cell.x + (cell.width - imgWidth) / 2;
          const y = cell.y + (cell.height - imgHeight) / 2;
          doc.addImage(imageDataUrl, "JPEG", x, y, imgWidth, imgHeight);
        }
      },
    });



    // ===== SIMPAN FILE =====
    const fileName = `${opd.nama_opd}_${item.nama_standar || "standar"}`
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase();
    doc.save(`SPP_${fileName}.pdf`);
  };


  // buat kolom di dalam komponen supaya bisa akses router & handleDownloadPDF
  const columns: Columns<LaporanData>[] = [
    {
      fieldId: "no",
      label: "No",
      render: (_, __, ___, rowIndex) => (
        <span className="font-medium text-lg text-gray-700">{(rowIndex ?? 0) + 1}</span>
      ),
    },
    { fieldId: "nama_standar", label: "Nama Standar" },

    // === BIAYA ===
    {
      fieldId: "biaya",
      label: "Biaya",
      render: (item) => {
        const b = item.biaya_tarif?.toString().trim() ?? "";
        if (!b || /^gratis$/i.test(b)) return "";
        // format rupiah kalau nilai numerik
        const numeric = Number(b.replace(/[^\d.-]/g, ""));
        if (!isNaN(numeric)) {
          return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(numeric);
        }
        return b;
      },
    },


    // === STATUS VALIDASI ===
    {
      fieldId: "status_validasi",
      label: "Status Validasi",
      render: (item) => {
        let color = "", icon = null, label = item.status_validasi || "Menunggu";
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
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border border-current ${color}`}>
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
            {/* Detail: putih -> abu-abu on hover */}
            <button
              onClick={() => router.push(`/opd/dashboard/laporan/detail/${item.id_jenis_pelayanan}`)}
              className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border transition-all shadow-sm"
            >
              <FileText className="w-4 h-4 inline-block mr-1" />
              Detail
            </button>

            {/* Download: gradient biru tua -> biru muda */}
            <button
              onClick={async () => {
                if (!selectedOpd) {
                  AlertNotification("Gagal", "Data OPD belum siap. Coba lagi nanti.", "error", 2000, false);
                  return;
                }

                // Tampilkan konfirmasi sebelum download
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
                    AlertNotification("Berhasil", "File PDF berhasil diunduh.", "success", 2000, false);
                  } catch (error) {
                    console.error("Gagal generate PDF:", error);
                    AlertNotification("Gagal", "Terjadi kesalahan saat membuat PDF.", "error", 2500, false);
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

  // === FETCH DATA OPD BERDASARKAN COOKIE ===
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


  return (
    <div className="p-6 space-y-4">
      <Toaster position="top-center" />
      <Card className="rounded-lg shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Manajemen Standar Pelayanan</CardTitle>
          <CardDescription className="text-gray-600">
            Daftar standar pelayanan OPD kamu — klik Detail untuk lihat, Download untuk simpan PDF.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <h2 className="text-xl font-semibold mb-2">Daftar Standar Pelayanan</h2>

          <Table
            data={data}
            columns={columns}
            isLoading={isLoading}
            emptyMessage="Tidak ada data standar pelayanan untuk OPD ini."
          />
        </CardContent>
      </Card>
    </div>
  );
}
