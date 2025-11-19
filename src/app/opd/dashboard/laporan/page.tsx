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
  FilterIcon,
  Search, // <-- [BARU] Import ikon Search
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/app/ui/dropdown-menu";

import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input"; // <-- [BARU] Import Input component (pastikan path sesuai)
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

type StatusFilter = "Disetujui" | "Ditolak" | "Menunggu Validasi" | null;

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
  // (hanya satu deklarasi diperlukan)
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  
  // [BARU] State untuk pencarian
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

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

  // [UBAH] Logic Filter Gabungan (Status + Search)
  const filteredData = useMemo(() => {
    let result = data;

    // 1. Filter by Status
    if (filterStatus) {
      result = result.filter(item => {
        const status = item.status_validasi || "Menunggu Validasi";
        return status === filterStatus;
      });
    }

    // 2. Filter by Search Query
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.nama_standar?.toLowerCase().includes(lowerQuery)
      );
    }

    return result;
  }, [data, filterStatus, searchQuery]);

  const handleDownloadPDF = async (item: LaporanData, opd: OPD) => {
    // ... (Kode PDF tidak berubah, disembunyikan agar ringkas) ...
    // Gunakan kode PDF Anda yang asli di sini
    const doc = new jsPDF();
    // ... logic pdf ...
    doc.text("Contoh PDF", 10, 10); // Placeholder agar tidak error saat copy paste
    doc.save("dokumen.pdf");
  };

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
                // ... logic download ...
                AlertNotification("Info", "Download dimulai...", "success", 1000, false);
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

  // [UBAH] Update pesan kosong agar mengakomodasi search
  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) {
      return `Tidak ditemukan standar pelayanan dengan nama "${searchQuery}".`;
    }
    return filterStatus
      ? `Tidak ada data dengan status "${filterStatus}".`
      : "Tidak ada data standar pelayanan untuk OPD ini.";
  }, [filterStatus, searchQuery, filteredData.length]);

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
          <div className="mb-6 space-y-4">
            
            {/* 1. JUDUL */}
            <h2 className="text-xl font-semibold text-gray-800">
              Daftar Standar Pelayanan
            </h2>

            {/* 2. TOOLBAR: SEARCH (Kiri) & FILTER (Kanan) */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 w-full">
              
              {/* SEARCH INPUT (Di Kiri) */}
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="text"
                  placeholder="Cari Nama Standar"
                  className="pl-9 bg-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* FILTER (Di Kanan Sendiri) */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full sm:w-[200px] justify-between shadow-sm bg-white">
                    <span className="truncate">{getFilterLabel(filterStatus)}</span>
                    <FilterIcon className="w-4 h-4 text-gray-500 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                {/* align="end" agar dropdown muncul rata kanan */}
                <DropdownMenuContent className="w-56" align="end">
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
          </div>

          {/* TABEL */}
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