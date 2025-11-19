'use client';

import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { motion } from 'framer-motion';
import {
  Eye,
  Edit,
  Trash2,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Search,
  FilterIcon
} from 'lucide-react';

// === KOMPONEN UI & CUSTOM ===
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/app/ui/card';
import { Button } from '@/app/ui/button';
import { Input } from '@/app/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/app/ui/dropdown-menu";
import { AlertNotification, AlertQuestion } from '@/app/ui/Alert';
import { Table, type Columns } from '@/components/table/table';

// === TYPE DEFINITIONS ===
import { FormPengajuan } from '@/types/layanan'; 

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
  let className = "px-2.5 py-0.5 rounded-full text-xs font-medium inline-flex items-center gap-1 border ";

  switch (label) {
    case "Selesai": 
      className += "bg-green-50 text-green-700 border-green-200";
      return <span className={className}><CheckCircle className="w-3 h-3" /> Selesai</span>;
    case "Ditolak":
      className += "bg-red-50 text-red-700 border-red-200";
      return <span className={className}><AlertCircle className="w-3 h-3" /> Ditolak</span>;
    case "Diproses":
      className += "bg-blue-50 text-blue-700 border-blue-200";
      return <span className={className}><Clock className="w-3 h-3" /> Diproses</span>;
    default: // "Baru"
      className += "bg-yellow-50 text-yellow-700 border-yellow-200";
      return <span className={className}><FileText className="w-3 h-3" /> Baru</span>;
  }
};

const getFilterLabel = (status: StatusFilter) => {
  switch (status) {
    case "Selesai": return "Status: Selesai";
    case "Ditolak": return "Status: Ditolak";
    case "Diproses": return "Status: Diproses";
    case "Baru": return "Status: Baru";
    default: return "Filter Status: Semua";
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
  
  // === 1. STATE ===
  const [dataPengajuan, setDataPengajuan] = useState<FormPengajuan[]>([]); 
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<StatusFilter>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  // === 2. FETCH DATA ===
  useEffect(() => {
    const currentIdOpd = getIdOpdFromCookie();
    if (!currentIdOpd) {
      AlertNotification("Sesi Tidak Ditemukan", "Sesi OPD tidak ditemukan. Silakan login ulang.", "error");
      setIsLoading(false);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get<FormPengajuan[]>( 
            `${apiUrl}/pengajuan?id_opd=${currentIdOpd}`, 
            { withCredentials: true }
        );
        const sortedData = response.data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setDataPengajuan(sortedData);
      } catch (err: any) {
        console.error("Gagal mengambil data:", err);
        const errorDetail = err.response?.data?.error || "Terjadi kesalahan pada server.";
        if (err.response?.status !== 404) {
            AlertNotification("Gagal Memuat Data", errorDetail, "error");
        }
        setDataPengajuan([]); 
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData(); 
  }, [apiUrl]);

  // === 3. FILTER DATA ===
  const filteredData = useMemo(() => {
    let result = dataPengajuan;

    if (filterStatus) {
      result = result.filter(item => (item.status_proses || "Baru") === filterStatus);
    }

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.judul_pengajuan?.toLowerCase().includes(lowerQuery) ||
        item.nama_pemohon_lengkap?.toLowerCase().includes(lowerQuery)
      );
    }
    return result;
  }, [dataPengajuan, filterStatus, searchQuery]);

  const emptyMessage = useMemo(() => {
    if (searchQuery && filteredData.length === 0) return `Tidak ditemukan data "${searchQuery}".`;
    if (filterStatus && filteredData.length === 0) return `Tidak ada data status "${filterStatus}".`;
    return "Belum ada pengajuan layanan yang masuk.";
  }, [filterStatus, searchQuery, filteredData.length]);


  // === 4. HANDLERS ===
  const handleDetail = (item: FormPengajuan) => {
    AlertNotification("Info", `Membuka detail: ${item.judul_pengajuan}`, "info", 2000);
  };

  const handleEdit = (item: FormPengajuan) => {
    AlertNotification("Info", "Fitur Edit sedang dikembangkan.", "info", 2000);
  };

  const handleDelete = async (id: number) => {
    // [FIXED] Menambahkan 5 parameter lengkap untuk AlertQuestion
    const result = await AlertQuestion(
        "Konfirmasi Hapus", 
        "Yakin ingin menghapus pengajuan ini?", 
        "warning",
        "Ya, Hapus!", 
        "Batal"
    );
    
    if (result.isConfirmed) {
       AlertNotification("Simulasi", "Data dihapus dari tampilan (Simulasi).", "success");
       setDataPengajuan((prev) => prev.filter(item => item.id_form_pengajuan !== id));
    }
  };

  // === 5. DEFINISI KOLOM TABEL (SESUAI REQUEST) ===
  const columns: Columns<FormPengajuan>[] = [ 
    {
      fieldId: "no",
      label: "No.",
      render: (_, __, ___, rowIndex) => <span className="text-gray-500 font-medium">{rowIndex! + 1}</span>
    },
    {
      fieldId: "jenis_pelayanan", 
      label: "Layanan OPD Tujuan", 
      render: (data) => (
        <span className="text-sm font-medium text-gray-700">
            {data.jenis_pelayanan?.nama_standar || '-'}
        </span>
      )
    },
    {
      fieldId: "judul_pengajuan", 
      label: "Judul Kegiatan",
      render: (data) => (
        <div className="flex flex-col">
            <span className="font-bold text-[#24364B] text-sm">{data.judul_pengajuan}</span>
            {/* Optional: Menampilkan instansi kecil di bawah judul */}
            <span className="text-[10px] text-gray-400">{data.instansi_pemohon}</span>
        </div>
      )
    },
    {
      fieldId: "created_at",
      label: "Tanggal Masuk",
      render: (data) => (
        <span className="text-sm text-gray-600">
          {new Date(data.created_at).toLocaleDateString("id-ID", {
            day: 'numeric', month: 'short', year: 'numeric'
          })}
        </span>
      )
    },
    {
      fieldId: "status_proses", 
      label: "Status",
      render: (data) => <div className="text-center">{formatStatus(data.status_proses)}</div> 
    },
    {
      fieldId: "aksi",
      label: "Aksi",
      render: (data) => (
        <div className="flex justify-center space-x-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50" onClick={(e) => { e.stopPropagation(); handleDetail(data); }} title="Lihat Detail">
            <Eye className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-yellow-600 hover:bg-yellow-50" onClick={(e) => { e.stopPropagation(); handleEdit(data); }} title="Edit Data">
            <Edit className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50" onClick={(e) => { e.stopPropagation(); handleDelete(data.id_form_pengajuan); }} title="Hapus Data">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    },
  ];

  // === 6. RENDER ===
  return (
    <motion.div 
      className="px-8 py-6 w-full"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden">
        
        <CardHeader className="bg-white border-b border-gray-100 pb-4">
            <CardTitle className="text-2xl font-bold text-[#24364B]">
                Pengajuan Masuk
            </CardTitle>
            <CardDescription className="text-gray-500 mt-1">
                Daftar permohonan layanan yang ditujukan ke OPD Anda.
            </CardDescription>
        </CardHeader>

        <CardContent className="p-6 space-y-4">
          
          {/* Toolbar: Search dan Filter */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 w-full">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                <Input
                  type="text"
                  placeholder="Cari Judul..."
                  className="pl-9 bg-white shadow-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full sm:w-[220px] justify-between shadow-sm bg-white">
                    <span className="truncate">{getFilterLabel(filterStatus)}</span>
                    <FilterIcon className="w-4 h-4 text-gray-500 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuItem onClick={() => setFilterStatus(null)}>Semua Status</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setFilterStatus("Baru")}>
                    <FileText className="w-4 h-4 mr-2 text-yellow-500" /> Baru
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus("Diproses")}>
                    <Clock className="w-4 h-4 mr-2 text-blue-500" /> Diproses
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus("Selesai")}>
                    <CheckCircle className="w-4 h-4 mr-2 text-green-500" /> Selesai
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus("Ditolak")}>
                    <AlertCircle className="w-4 h-4 mr-2 text-red-500" /> Ditolak
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
          </div>

          {/* TABEL DATA */}
          <Table<FormPengajuan>
            data={filteredData} 
            columns={columns}
            isLoading={isLoading}
            emptyMessage={emptyMessage}
            onRowClick={handleDetail} 
          />
        </CardContent>
      </Card>
    </motion.div>
  );
}