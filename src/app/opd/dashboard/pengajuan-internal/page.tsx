"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useLayananStore } from "@/types/layananStore";

import {
  Trash2,
  Clock,
  CheckCircle,
  FileText,
  Search,
  House,
  XCircle,
} from "lucide-react";

// === KOMPONEN UI & CUSTOM ===
import {
  Card,
  CardContent,
} from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/app/ui/breadcrumb";
import { AlertNotification, AlertQuestion } from "@/app/ui/Alert";
import { Table, type Columns } from "@/components/table/table";

// === TYPE DEFINITIONS ===
import { FormPengajuan } from "@/types/layanan";

interface UserCookie {
  id: number;
  id_opd: number;
}

type StatusFilter = "Baru" | "Diproses" | "Selesai" | "Ditolak" | null;

// =======================================================
// === HELPER FUNCTIONS ===
// =======================================================

const formatStatus = (status: string | null) => {
  const label = status || "Baru";
  const baseClass = "px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-2 border transition-colors duration-200 ";

  switch (label) {
    case "Selesai":
      return (
        <span className={baseClass + "bg-emerald-100 text-emerald-700 border-emerald-200"}>
          <CheckCircle className="w-3.5 h-3.5" /> Selesai
        </span>
      );
    case "Ditolak":
      return (
        <span className={baseClass + "bg-red-100 text-red-700 border-red-200"}>
          <XCircle className="w-3.5 h-3.5" /> Ditolak
        </span>
      );
    case "Diproses":
      return (
        <span className={baseClass + "bg-amber-100 text-amber-700 border-amber-200"}>
          <Clock className="w-3.5 h-3.5" /> Diproses
        </span>
      );
    default: // "Baru"
      return (
        <span className={baseClass + "bg-blue-100 text-blue-700 border-blue-200"}>
          <FileText className="w-3.5 h-3.5" /> Baru
        </span>
      );
  }
};

const getIdOpdFromCookie = (): number | null => {
  const userInfoCookie = Cookies.get("user_info");
  if (!userInfoCookie) return null;
  try {
    const parsed = JSON.parse(userInfoCookie) as UserCookie;
    return parsed.id_opd || null;
  } catch (e) {
    console.error("Gagal parse cookie:", e);
    return null;
  }
};

// =======================================================
// === MAIN COMPONENT ===
// =======================================================
export default function PengajuanInternalPage() {
  // === STATE & STORE ===
  const { isTableVisible, selectedYear } = useLayananStore();

  const [dataPengajuan, setDataPengajuan] = useState<FormPengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  const filterStatus: StatusFilter = null; 

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  // === FETCH DATA ===
  useEffect(() => {
    const currentIdOpd = getIdOpdFromCookie();
    if (!currentIdOpd) {
      AlertNotification("Sesi Tidak Ditemukan", "Sesi OPD tidak ditemukan. Silakan login ulang.", "error");
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);

      if (!isTableVisible || !selectedYear) {
        setDataPengajuan([]);
        setIsLoading(false);
        return;
      }

      try {
        await new Promise((r) => setTimeout(r, 500));

        const response = await axios.get<FormPengajuan[]>(
          `${apiUrl}/pengajuan?id_opd=${currentIdOpd}`,
          { withCredentials: true }
        );

        const yearFiltered = response.data.filter((item) => {
          const itemYear = new Date(item.created_at).getFullYear();
          return itemYear === selectedYear;
        });

        const sortedData = yearFiltered.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setDataPengajuan(sortedData);
      } catch (err) { 
        console.error("Gagal mengambil data:", err);
        
        let errorDetail = "Terjadi kesalahan pada server.";
        let is404 = false;

        // [FIX] Casting Manual Aman (Tanpa isAxiosError)
        // Kita definisikan struktur error secara manual
        const error = err as { response?: { data?: { error?: string }; status?: number } };

        if (error.response?.data?.error) {
            errorDetail = error.response.data.error;
        }
        
        if (error.response?.status === 404) {
            is404 = true;
        }

        if (!is404) {
          AlertNotification("Gagal Memuat Data", errorDetail, "error");
        }
        setDataPengajuan([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [apiUrl, isTableVisible, selectedYear]);

  // === FILTER LOGIC (Search & Status) ===
  const filteredData = useMemo(() => {
    let result = dataPengajuan;

    if (filterStatus) {
      result = result.filter(
        (item) => (item.status_proses || "Baru") === filterStatus
      );
    }

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.judul_pengajuan?.toLowerCase().includes(lowerQuery) ||
          item.nama_pemohon_lengkap?.toLowerCase().includes(lowerQuery) ||
          item.instansi_pemohon?.toLowerCase().includes(lowerQuery)
      );
    }
    return result;
  }, [dataPengajuan, filterStatus, searchQuery]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // === LOGIKA EMPTY MESSAGE 3 KONDISI ===
  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) {
      return `Tidak ditemukan data dengan kata kunci "${searchQuery}".`;
    }
    if (!isTableVisible) {
      return "Silakan pilih Bulan, Tahun, dan klik tombol Aktifkan untuk melihat data.";
    }
    if (filterStatus && filteredData.length === 0) {
      return `Tidak ada data dengan status "${filterStatus}".`;
    }
    return "Belum ada pengajuan layanan yang masuk pada periode ini.";
  }, [filterStatus, searchQuery, filteredData.length, isTableVisible]);

  // === HANDLERS ===
  const handleDetail = (item: FormPengajuan) => {
    router.push(`/opd/dashboard/pengajuan-internal/detail/${item.id_form_pengajuan}`);
  };

  const handleDelete = async (id: number) => {
    const result = await AlertQuestion(
      "Konfirmasi Hapus",
      "Yakin ingin menghapus pengajuan ini?",
      "warning",
      "Ya, Hapus!",
      "Batal"
    );
    if (result.isConfirmed) {
      AlertNotification(
        "Simulasi",
        "Data dihapus dari tampilan (Simulasi).",
        "success"
      );
      setDataPengajuan((prev) =>
        prev.filter((item) => item.id_form_pengajuan !== id)
      );
    }
  };

  // === DEFINISI KOLOM TABEL ===
  const columns: Columns<FormPengajuan>[] = [
    {
      fieldId: "no",
      label: "NO",
      render: (_, __, ___, rowIndex) => (
        <div className="w-full text-center">
          <span className="font-medium text-gray-700">
            {(currentPage - 1) * itemsPerPage + (rowIndex || 0) + 1}
          </span>
        </div>
      ),
    },
    {
      fieldId: "judul_pengajuan",
      label: "JUDUL PENGAJUAN",
      render: (data) => (
        <span className="font-bold text-gray-800 text-sm leading-tight">
          {data.judul_pengajuan}
        </span>
      ),
    },
    {
      fieldId: "nama_pemohon_lengkap",
      label: "PEMOHON",
      render: (data) => (
        <div className="flex flex-col gap-0.5">
          <div className="text-sm font-medium text-gray-700">
            {data.nama_pemohon_lengkap}
          </div>
          {data.instansi_pemohon && (
            <span className="text-xs text-gray-500">
              {data.instansi_pemohon}
            </span>
          )}
        </div>
      ),
    },
    {
      fieldId: "jenis_pelayanan",
      label: "LAYANAN TUJUAN",
      render: (data) => (
        <span className="text-sm text-black">
          {data.jenis_pelayanan?.nama_standar || "-"}
        </span>
      ),
    },
    {
      fieldId: "status_proses",
      label: "STATUS",
      render: (data) => <div>{formatStatus(data.status_proses)}</div>,
    },
    {
      fieldId: "aksi",
      label: "AKSI",
      render: (data) => (
        <div className="flex items-center gap-2">
          <Button
            onClick={(e) => {
              e.stopPropagation();
              handleDetail(data);
            }}
            className="px-3.5 py-1.5 h-9 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border border-gray-300 transition-all shadow-sm flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4" />
            Detail
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-gray-400 hover:text-red-600 hover:bg-red-50"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(data.id_form_pengajuan);
            }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-2 min-h-screen w-full">
      {/* BREADCRUMB */}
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
                Pengajuan Masuk
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* JUDUL & DESKRIPSI */}
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">
          Daftar Pengajuan Masuk
        </h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">
          Berikut adalah daftar semua permohonan layanan masyarakat berdasarkan
          OPD dan tahun yang dipilih.
        </p>
      </div>

      {/* CARD UTAMA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="border border-gray-200 shadow-sm bg-white rounded-xl overflow-hidden">
          <CardContent className="p-6">
            {/* TOOLBAR: SEARCH */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
              {/* Search Input */}
              <div className="relative w-full sm:w-[280px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Cari pengajuan..."
                  className="pl-10 h-10 w-full bg-white border border-gray-300 focus:ring-2 focus:ring-blue-100 transition-all rounded-md"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  disabled={!isTableVisible}
                />
              </div>
            </div>

            {/* TABEL DATA */}
            <div className="rounded-lg border border-gray-100 overflow-hidden">
              <Table<FormPengajuan>
                data={currentItems}
                columns={columns}
                isLoading={isLoading}
                emptyMessage={emptyMessage}
                onRowClick={handleDetail}
                // Props Pagination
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