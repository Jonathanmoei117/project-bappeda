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

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

interface UserCookie {
  id: number;
  id_opd: number;
}

// Update Type Data (Sesuaikan dengan response JSON dari backend)
type LaporanData = JenisPelayanan & {
  validator_nama?: string | null;
  // Field ini yang menyimpan path gambar di database
  sistem_mekanisme_prosedur_path?: string | null; 
};

type StatusFilter = "Disetujui" | "Ditolak" | "Menunggu Validasi" | null;

const getStatusColor = (status: StatusFilter) => {
  switch (status) {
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

const getStatusDotColor = (status: StatusFilter) => {
  switch (status) {
    case "Menunggu Validasi":
      return "bg-yellow-500";
    case "Ditolak":
      return "bg-red-500";
    case "Disetujui":
      return "bg-green-500";
    default:
      return "bg-gray-400";
  }
};

export default function LaporanPage() {
  const router = useRouter();
  
  const { isTableVisible, selectedDate, selectedOpd } = useLayananStore();

  const [data, setData] = useState<LaporanData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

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

          const targetDate = new Date(selectedDate);
          const targetYear = targetDate.getFullYear();
          const targetMonth = targetDate.getMonth();

          const dateFiltered = processed.filter((item) => {
            const itemDate = new Date(item.created_at);
            return (
              itemDate.getFullYear() === targetYear &&
              itemDate.getMonth() === targetMonth
            );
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

  // [FILTERING]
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

  // =========================================================================
  // --- [UPDATE FIX] LOGIKA DOWNLOAD PDF ---
  // =========================================================================
  const handleDownloadPDF = async (item: LaporanData) => {
    const toastId = toast.loading("Sedang memproses PDF...");

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // --- 1. Header PDF ---
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("Laporan Detail Standar Pelayanan", 14, 15);

      const periodeStr = selectedDate
        ? format(new Date(selectedDate), "MMMM yyyy", { locale: id })
        : "-";

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`OPD: ${selectedOpd?.nama_opd || "-"}`, 14, 22);
      doc.text(`Periode: ${periodeStr}`, 14, 27);

      const formattedBiaya =
        item.biaya_tarif && item.biaya_tarif !== "Gratis"
          ? `Rp ${Number(
              item.biaya_tarif.replace(/[^0-9]/g, "")
            ).toLocaleString("id-ID")}`
          : item.biaya_tarif || "Gratis";

      // --- 2. Generate Table ---
      autoTable(doc, {
        startY: 35,
        head: [["No", "Komponen", "Keterangan"]],
        body: [
          ["1", "Nama Standar", item.nama_standar],
          ["2", "Dasar Hukum", item.dasar_hukum],
          ["3", "Persyaratan", item.persyaratan],
          ["4", "Gambar Alur", "Terlampir"],
          ["5", "Waktu Pelayanan", item.waktu_pelayanan],
          ["6", "Biaya / Tarif", formattedBiaya],
          ["7", "Produk Pelayanan", item.produk_pelayanan],
          ["8", "Fasilitas", item.fasilitas],
          ["9", "Kompetensi Pelaksana", item.kompetensi_pelaksana],
          ["10", "Pengawasan Internal", item.pengawasan_internal],
          ["11", "Jumlah Pelaksana", `${item.jumlah_pelaksana || 0} orang`],
          ["12", "Jaminan Pelayanan", item.jaminan_pelayanan],
          ["13", "Saran & Masukan", item.saran_dan_masukan],
          ["14", "Jaminan Keamanan", item.jaminan_keamanan],
          ["15", "Evaluasi Kinerja", item.evaluasi_kinerja],
        ],
        theme: "grid",
        headStyles: { fillColor: [0, 78, 93], textColor: 255 },
        styles: {
          fontSize: 10,
          cellPadding: 3,
          lineWidth: 0.1,
          lineColor: [200, 200, 200],
          valign: "top",
        },
        columnStyles: {
          0: { halign: "center", cellWidth: 15 },
          1: { fontStyle: "bold", cellWidth: 50 },
        },
      });

      // --- 3. Logika Gambar ---
      const imagePath = item.sistem_mekanisme_prosedur_path;

      if (imagePath) {
        try {
          // A. Konstruksi URL
          let imgUrl = imagePath;
          if (!imgUrl.startsWith("http")) {
            const baseUrl = apiUrl.replace(/\/api\/?$/, "");
            const fileName = imgUrl.split(/[/\\]/).pop();
            imgUrl = `${baseUrl}/uploads/${fileName}`;
          }

          console.log("Mencoba download gambar dari:", imgUrl);

          // B. Fetch File
          const response = await fetch(imgUrl);
          if (!response.ok) throw new Error("Gagal mengunduh file lampiran.");
          const blob = await response.blob();

          // C. Hitung Posisi Y (Di bawah tabel)
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const finalY = (doc as any).lastAutoTable.finalY || 200;
          let currentY = finalY + 15;

          // Cek Halaman Baru
          if (currentY + 50 > pageHeight) {
            doc.addPage();
            currentY = 20;
          }

          // Judul Lampiran
          doc.setFont("helvetica", "bold");
          doc.setFontSize(11);
          doc.text("Lampiran: Alur Pelayanan", pageWidth / 2, currentY, { align: "center" });
          currentY += 10;

          // D. Cek Tipe File
          if (blob.type.startsWith("image/")) {
            // === JIKA GAMBAR (JPG/PNG) ===
            const base64Img = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });

            const imgProps = doc.getImageProperties(base64Img);
            const margin = 20;
            const availableWidth = pageWidth - margin * 2;
            const imgHeight = (imgProps.height * availableWidth) / imgProps.width;

            // Cek lagi muat nggak gambarnya
            if (currentY + imgHeight > pageHeight) {
              doc.addPage();
              currentY = 20;
            }

            const imgFormat = blob.type.includes("png") ? "PNG" : "JPEG";
            doc.addImage(base64Img, imgFormat, margin, currentY, availableWidth, imgHeight);
          
          } else {
            // === JIKA BUKAN GAMBAR (PDF/DOC) ===
            doc.setFont("helvetica", "italic");
            doc.setFontSize(10);
            doc.setTextColor(100); // Abu-abu
            
            doc.text(
              "(File lampiran berupa Dokumen PDF. Tidak dapat ditampilkan sebagai gambar di sini.)",
              pageWidth / 2,
              currentY + 10,
              { align: "center" }
            );
            
            doc.setTextColor(0); // Reset warna hitam
          }

        } catch (imgError) {
          console.error("Error loading image:", imgError);
          // Tetap lanjut download PDF walau gambar gagal
        }
      }

      // --- 4. Simpan PDF ---
      const cleanName = item.nama_standar.replace(/[^a-zA-Z0-9]/g, "_");
      doc.save(`Laporan_${cleanName}.pdf`);

      toast.success("PDF berhasil diunduh!", { id: toastId });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Gagal membuat PDF", { id: toastId });
    }
  };

  const filterOptions = [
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
      fieldId: "aksi",
      label: "AKSI",
      render: (item) => {
        // === [BYPASS] Selalu tampilkan tombol Unduh tanpa syarat status ===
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

            {/* Tombol Unduh selalu muncul */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDownloadPDF(item)}
              className="px-3.5 py-1.5 h-9 text-[13px] font-semibold rounded-md text-white border-none shadow-md transition-all bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 hover:shadow-lg hover:-translate-y-0.5 flex items-center gap-1.5"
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
    return filterStatus
      ? `Tidak ada data dengan status "${filterStatus}".`
      : "Tidak ada data standar pelayanan untuk periode ini.";
  }, [filterStatus, searchQuery, filteredData.length, isTableVisible]);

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
                    <span
                      className={`font-medium ${getStatusColor(filterStatus)}`}
                    >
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
                      className={`flex items-center justify-between py-3 px-4 cursor-pointer transition-colors ${
                        filterStatus === filter.key
                          ? "bg-gray-100 border-l-4 border-l-gray-400"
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
    </motion.div>
    </div>
  );
}