"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Cookies from 'js-cookie';

import { Table, type Columns } from '@/components/table/table';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/app/ui/card';
import { Button } from '@/app/ui/button';
import { Input } from "@/app/ui/input"; // Pastikan import Input ada
import { 
  Eye, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Search, 
  FilterIcon 
} from 'lucide-react';
import { AlertNotification } from '@/app/ui/Alert';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/app/ui/dropdown-menu";

// --- INTERFACE ---
interface FormPemohon {
  id: number;
  judul: string;
  nama_lengkap: string;
  jenis_layanan: number;
  status_validasi: string;
  created_at: string;
  
  // Relasi untuk Nama Layanan
  jenis_pelayanan_detail?: {
    nama_standar: string;
  };
}

interface UserCookie {
  id: number;
  id_opd: number;
}

// --- HELPER COOKIE ---
const getIdOpdFromCookie = (): number | null => {
  const userInfoCookie = Cookies.get("user_info");
  if (!userInfoCookie) return null;
  try {
    const parsed = JSON.parse(userInfoCookie) as UserCookie;
    return parsed.id_opd || null;
  } catch (e) {
    return null;
  }
};

// --- HELPER FILTER LABEL ---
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

export default function LayananPublikPage() {
  const router = useRouter();
  const [dataPengajuan, setDataPengajuan] = useState<FormPemohon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // [BARU] State Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);
  
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  // --- FETCH DATA ---
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const idOpd = getIdOpdFromCookie();

      if (!idOpd) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await axios.get<{ data: FormPemohon[] }>(
          `${apiUrl}/form-pemohon/opd/${idOpd}`,
          { withCredentials: true }
        );
        setDataPengajuan(response.data.data || []);
      } catch (err: any) {
        console.error("Error:", err);
        AlertNotification("Gagal", "Gagal mengambil data.", "error", 3000, true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [apiUrl]);

  // [BARU] Logic Filter Gabungan (Status + Search)
const filteredData = useMemo(() => {
    let result = dataPengajuan;

    // 1. Filter by Status
    if (filterStatus) {
      result = result.filter((item) => {
        const status = item.status_validasi;

        // Jika User memilih filter "Menunggu Validasi"
        if (filterStatus === "Menunggu Validasi") {
          // Maka tampilkan data yang statusnya NULL, KOSONG, atau "Menunggu"
          return !status || status === "" || status === "Menunggu";
        }

        // Untuk status "Disetujui" atau "Ditolak", harus sama persis
        return status === filterStatus;
      });
    }

    // 2. Filter by Search Query (Nama Pemohon ATAU Judul Pengajuan)
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.nama_lengkap?.toLowerCase().includes(lowerQuery) ||
          item.judul?.toLowerCase().includes(lowerQuery)
      );
    }

    return result;
  }, [dataPengajuan, filterStatus, searchQuery]);

  // [BARU] Pesan Kosong Dinamis
  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) {
      return `Tidak ditemukan pengajuan dengan kata kunci "${searchQuery}".`;
    }
    return filterStatus
      ? `Tidak ada pengajuan dengan status "${filterStatus}".`
      : "Belum ada pengajuan yang masuk.";
  }, [filterStatus, searchQuery, filteredData.length]);

  // --- HANDLER DETAIL ---
  const handleDetail = (item: FormPemohon) => {
    router.push(`/opd/dashboard/publik/detail/${item.id}`); 
  };

  // --- COLUMNS ---
  const columns: Columns<FormPemohon>[] = [
    {
      fieldId: "no",
      label: "No.",
      render: (_, __, ___, index) => <span className="text-center block">{index! + 1}</span>
    },
    {
      fieldId: "nama_lengkap",
      label: "Nama Pemohon",
      render: (data) => <span className="font-medium text-gray-900">{data.nama_lengkap}</span>
    },
    {
      fieldId: "judul",
      label: "Judul Pengajuan",
      render: (data) => <span>{data.judul}</span>
    },
    {
        fieldId: "jenis_layanan", 
        label: "Judul Layanan",
        render: (data) => (
            <span className="text-sm text-gray-600">
                {data.jenis_pelayanan_detail?.nama_standar || `Layanan #${data.jenis_layanan}`}
            </span>
        )
    },
    {
      fieldId: "status_validasi",
      label: "Status",
      render: (item) => {
        const status = item.status_validasi;
        let color = "bg-amber-100 text-amber-800 border-amber-200";
        let icon = <Clock className="w-3 h-3 mr-1" />;
        let label = status || "Menunggu Validasi";

        if (status === "Disetujui") {
            color = "bg-emerald-100 text-emerald-800 border-emerald-200";
            icon = <CheckCircle className="w-3 h-3 mr-1" />;
        } else if (status === "Ditolak") {
            color = "bg-red-100 text-red-800 border-red-200";
            icon = <AlertCircle className="w-3 h-3 mr-1" />;
        }

        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${color}`}>
            {icon} {label}
          </span>
        );
      },
    },
    {
      fieldId: "aksi",
      label: "Aksi",
      render: (data) => (
        <div className="flex justify-center">
          <Button 
            size="sm" variant="outline" 
            className="h-8 w-8 p-0 text-blue-600 border-blue-200 hover:bg-blue-50"
            onClick={() => handleDetail(data)}
            title="Lihat Detail & Validasi"
          >
            <Eye size={16} />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="p-6 w-full space-y-6">
      <Card className="shadow-md border-0">
        <CardHeader className="pb-2">
          <CardTitle className="text-xl text-[#24364B]">Daftar Pengajuan Masuk</CardTitle>
          <CardDescription>Daftar antrian permohonan layanan dari masyarakat</CardDescription>
        </CardHeader>
        
        {/* [BARU] UPDATE CARD CONTENT DENGAN SEARCH & FILTER */}
        <CardContent>
          <div className="mb-6 space-y-4">
            
            {/* 1. JUDUL (Opsional: Bisa dihapus jika judul di CardHeader sudah cukup, tapi sesuai template sebelumnya saya pertahankan) */}
            <h2 className="text-lg font-semibold text-gray-800">
              Data Pengajuan
            </h2>

            {/* 2. TOOLBAR: SEARCH (Kiri) & FILTER (Kanan) */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 w-full">
              
              {/* SEARCH INPUT */}
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="text"
                  placeholder="Cari Pemohon / Judul..."
                  className="pl-9 bg-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* FILTER */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full sm:w-[200px] justify-between shadow-sm bg-white">
                    <span className="truncate">{getFilterLabel(filterStatus)}</span>
                    <FilterIcon className="w-4 h-4 text-gray-500 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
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

          <Table<FormPemohon>
            data={filteredData} // Gunakan filteredData
            columns={columns}
            isLoading={isLoading}
            emptyMessage={emptyMessage} // Gunakan pesan dinamis
          />
        </CardContent>
      </Card>
    </div>
  );
}