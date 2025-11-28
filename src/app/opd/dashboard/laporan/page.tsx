"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Cookies from "js-cookie";
import toast, { Toaster } from "react-hot-toast";
import { jsPDF } from "jspdf";
import "jspdf-autotable"; 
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

// Interface tambahan untuk mengakali TypeScript jsPDF autotable
interface jsPDFWithAutoTable extends jsPDF {
  autoTable: (options: unknown) => void;
  lastAutoTable?: { finalY: number };
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

interface UserCookie {
  id: number;
  id_opd: number;
}

type LaporanData = JenisPelayanan & {
  validator_nama?: string | null;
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
  
  // [UBAH 1] Ambil selectedDate alih-alih selectedYear
  const { isTableVisible, selectedDate, selectedOpd } = useLayananStore();

  const [data, setData] = useState<LaporanData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const userInfoCookie = Cookies.get("user_info");

      if (!userInfoCookie) {
        setData([]);
        setIsLoading(false);
        return;
      }

      // [UBAH 2] Cek validitas selectedDate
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
          `${apiUrl}/standar-pelayanan/opd/${encodeURIComponent(
            String(opdId)
          )}`,
          { withCredentials: true }
        );

        if (resp.data && Array.isArray(resp.data.data)) {
          const processed: LaporanData[] = resp.data.data.map((it) => ({
            ...it,
            validator_nama: it.validator_pemda?.nama || null,
          }));

          // [UBAH 3] Filter berdasarkan Bulan dan Tahun dari selectedDate
          const targetDate = new Date(selectedDate);
          const targetYear = targetDate.getFullYear();
          const targetMonth = targetDate.getMonth(); // 0-11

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
  }, [isTableVisible, selectedDate]); // [UBAH 4] Dependency array ganti ke selectedDate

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

  const handleDownloadPDF = (item: LaporanData) => {
    if (item.status_validasi !== "Disetujui") {
      toast.error("Laporan belum disetujui oleh Pemda, tidak dapat diunduh.");
      return;
    }

    const doc = new jsPDF() as jsPDFWithAutoTable;

    doc.setFontSize(14);
    doc.text("Laporan Detail Standar Pelayanan", 14, 15);

    // [UBAH 5] Tampilkan Periode Bulan Tahun di PDF
    const periodeStr = selectedDate 
      ? format(new Date(selectedDate), "MMMM yyyy", { locale: id }) 
      : "-";

    doc.setFontSize(10);
    doc.text(`OPD: ${selectedOpd?.nama_opd || "-"}`, 14, 22);
    doc.text(`Periode: ${periodeStr}`, 14, 27);

    const formattedBiaya =
      item.biaya_tarif && item.biaya_tarif !== "Gratis"
        ? `Rp ${Number(
            item.biaya_tarif.replace(/[^0-9]/g, "")
          ).toLocaleString("id-ID")}`
        : item.biaya_tarif || "Gratis";

    doc.autoTable({
      startY: 35,
      head: [["Atribut", "Keterangan"]],
      body: [
        ["Nama Standar", item.nama_standar],
        ["Dasar Hukum", item.dasar_hukum],
        ["Persyaratan", item.persyaratan],
        ["Waktu Pelayanan", item.waktu_pelayanan],
        ["Biaya / Tarif", formattedBiaya],
        ["Produk Pelayanan", item.produk_pelayanan],
        ["Fasilitas", item.fasilitas],
        ["Kompetensi Pelaksana", item.kompetensi_pelaksana],
        ["Pengawasan Internal", item.pengawasan_internal],
        ["Jumlah Pelaksana", `${item.jumlah_pelaksana || 0} orang`],
        ["Jaminan Pelayanan", item.jaminan_pelayanan],
        ["Saran & Masukan", item.saran_dan_masukan],
        ["Jaminan Keamanan", item.jaminan_keamanan],
        ["Evaluasi Kinerja", item.evaluasi_kinerja],
        ["Status Validasi", item.status_validasi || "Menunggu Validasi"],
        ["Validator", item.validator_nama || "-"],
        [
          "Tanggal Dibuat",
          new Date(item.created_at).toLocaleDateString("id-ID"),
        ],
      ],
      theme: "grid",
      headStyles: { fillColor: [0, 78, 93], textColor: 255 },
      styles: {
        fontSize: 8,
        cellPadding: 2,
        lineWidth: 0.1,
        lineColor: [200, 200, 200],
      },
      columnStyles: { 0: { fontStyle: "bold", width: 55 } },
    });

    const fileName = `${selectedOpd?.nama_opd || "OPD"}_${
      item.nama_standar || "standar"
    }`
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase();

    doc.save(`Laporan_${fileName}.pdf`);
    toast.success("PDF berhasil diunduh");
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
        <div className="w-full text-center">
          <span className="font-semibold text-gray-700">
            {(currentPage - 1) * itemsPerPage + (rowIndex || 0) + 1}
          </span>
        </div>
      ),
    },
    {
      fieldId: "nama_standar",
      label: "NAMA STANDAR",
      render: (item) => (
        <span className="text-gray-800 text-sm">
          {item.nama_standar}
        </span>
      ),
    },
    {
      fieldId: "biaya",
      label: "BIAYA",
      render: (item) => {
        const b = item.biaya_tarif?.toString().trim() ?? "";

        if (!b || /^gratis$/i.test(b)) {
          return <span className="text-sm text-black">Gratis</span>;
        }

        const numeric = Number(b.replace(/[^\d.-]/g, ""));

        if (numeric === 0) {
           return <span className="text-sm text-black">Gratis</span>;
        }

        if (!isNaN(numeric)) {
          return (
            <span className="text-sm text-black">
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              }).format(numeric)}
            </span>
          );
        }

        return <span className="text-sm text-black">{b}</span>;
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
            color = "bg-emerald-100 text-emerald-700 border-emerald-200";
            icon = <CheckCircle className="w-3.5 h-3.5 mr-1.5" />;
            break;
          case "Ditolak":
            color = "bg-red-100 text-red-700 border-red-200";
            icon = <AlertCircle className="w-3.5 h-3.5 mr-1.5" />;
            break;
          default:
            color = "bg-amber-100 text-amber-700 border-amber-200";
            icon = <Clock className="w-3.5 h-3.5 mr-1.5" />;
            break;
        }

        return (
          <div className="flex justify-center w-full">
            <span
              className={`inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold border ${color}`}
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
        const isApproved = item.status_validasi === "Disetujui";

        return (
          <div className="flex items-center justify-center gap-2">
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

            {isApproved && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownloadPDF(item)}
                className="px-3.5 py-1.5 h-9 text-[13px] font-bold rounded-md text-white border-none shadow-md transition-all bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 hover:shadow-lg hover:-translate-y-0.5 flex items-center gap-1.5"
                title="Download PDF Laporan"
              >
                <Download className="w-3.5 h-3.5" />
                Unduh
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) {
      return `Tidak ditemukan standar pelayanan dengan nama "${searchQuery}".`;
    }
    // [UBAH 6] Pesan kosong disesuaikan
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
    </div>
  );
}