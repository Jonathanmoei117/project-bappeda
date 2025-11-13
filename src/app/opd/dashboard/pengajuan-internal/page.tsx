'use client';

// Import React dan hook
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';

// 1. Impor komponen Table kustom Anda
import { Table, type Columns } from '@/components/table/table';

// 2. Impor Tipe Data yang TEPAT
import { FormPengajuan } from '@/types/layanan'; 

// 3. Impor komponen UI lainnya
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/app/ui/card';
import { Button } from '@/app/ui/button';
import { Eye, Edit, Trash2, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { AlertNotification, AlertQuestion } from '@/app/ui/Alert';


// 4. Fungsi helper untuk Status
const formatStatus = (status: string | null) => {
  let className = "px-2 py-0.5 rounded-full text-xs font-medium ";
  let label = status || "Menunggu Validasi";
  let icon = <Clock className="w-4 h-4 mr-1" />;

  switch (label) {
    case "Disetujui":
      className += "bg-green-100 text-green-800";
      icon = <CheckCircle className="w-4 h-4 mr-1" />;
      break;
    case "Ditolak":
      className += "bg-red-100 text-red-800";
      icon = <AlertCircle className="w-4 h-4 mr-1" />;
      break;
    case "Menunggu Validasi":
    default:
      className += "bg-yellow-100 text-yellow-800";
      break;
  }
  return <span className={`inline-flex items-center ${className}`}>{icon} {label}</span>;
};

//===============
// Helper, Tipe data, dll.
//===============

// Tipe untuk data cookie
interface UserCookie {
  id: number;
  id_opd: number;
}

// Tipe untuk balikan data API
interface ApiFormPengajuanResponse {
  data: FormPengajuan[];
}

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


export default function PengajuanInternalPage() { 
  
  // === 1. STATE ===
  const [dataPengajuan, setDataPengajuan] = useState<FormPengajuan[]>([]); 
  const [isLoading, setIsLoading] = useState(true);
  
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  // === 2. USE EFFECT (SEKARANG MENGGUNAKAN API ASLI) ===
  useEffect(() => {
    // --- KODE ASLI UNTUK FETCH API (SEKARANG AKTIF) ---
    const fetchData = async () => {
      setIsLoading(true);
      const idOpd = getIdOpdFromCookie();
      if (!idOpd) {
        AlertNotification("Error", "Sesi OPD tidak ditemukan.", "error", 3000, false);
        setIsLoading(false);
        return;
      }
      try {
        const response = await axios.get<ApiFormPengajuanResponse>( 
          `${apiUrl}/pengajuan/opd/${idOpd}`, // <-- Endpoint yang BENAR
          { withCredentials: true }
        );
        setDataPengajuan(response.data.data || []);
      } catch (err: any) {
        const errorMessage = err.response?.data?.message || err.message;
        AlertNotification("Gagal", `Gagal mengambil data: ${errorMessage}`, "error", 3000, true);
        setDataPengajuan([]); 
      } finally {
        setIsLoading(false);
      }
    };
    fetchData(); // <-- Memanggil fungsi fetch API

  }, [apiUrl]); 

  // === 3. HANDLERS (HANYA CONSOLE.LOG) ===
  
  const handleEdit = (item: FormPengajuan) => {
    console.log("Aksi Edit (data):", item);
    AlertNotification("Info", "(Contoh) Buka mode edit...", "info", 1500, false);
  };

  const handleDelete = async (id: number) => {
    console.log("Aksi Hapus (ID):", id);
    const result = await AlertQuestion(
      "Anda Yakin?",
      "Data pengajuan ini akan dihapus.",
      "warning",
      "Ya, Hapus",
      "Batal"
    );
    if (result.isConfirmed) {
       AlertNotification("Berhasil", "(Contoh) Data berhasil dihapus.", "success", 2000, false);
       // Nanti Anda bisa aktifkan kode ini untuk hapus data dari tabel
       // setDataPengajuan(dataPengajuan.filter(item => item.id_form_pengajuan !== id));
    }
  };

  const handleDetail = (item: FormPengajuan) => {
    console.log("Aksi Detail (data):", item);
    AlertNotification("Info", "(Contoh) Buka halaman detail...", "info", 1500, false);
  };


  // === 4. DEFINISI KOLOM (Sudah benar) ===
  const columns: Columns<FormPengajuan>[] = [ 
    {
      fieldId: "no",
      label: "No.",
      render: (data, e, d, rowIndex) => <span>{rowIndex! + 1}</span>
    },
    {
      fieldId: "judul_kegiatan", 
      label: "Judul Pengajuan",
      render: (data) => <span className="font-semibold">{data.judul_kegiatan}</span> 
    },
    {
      fieldId: "instansi_pemohon", 
      label: "OPD Pemohon",
      render: (data) => <span>{data.instansi_pemohon}</span> 
    },
    {
      fieldId: "jenis_pelayanan", 
      label: "Layanan Tujuan", 
      render: (data) => <span>{data.jenis_pelayanan.nama_standar}</span> 
    },
    {
      fieldId: "status_validasi", 
      label: "Status",
      render: (data) => <div className="text-center">{formatStatus(data.status_validasi)}</div> 
    },
    {
      fieldId: "created_at",
      label: "Tgl. Pengajuan",
      render: (data) => (
        <span>
          {new Date(data.created_at).toLocaleDateString("id-ID", {
            day: '2-digit', month: 'short', year: 'numeric'
          })}
        </span>
      )
    },
    {
      fieldId: "aksi",
      label: "Aksi",
      render: (data, handleEdit, handleDelete) => (
        <div className="flex justify-start space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => { e.stopPropagation(); handleDetail(data); }}
            title="Lihat Detail"
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-yellow-600 border-yellow-500 hover:bg-yellow-50 hover:text-yellow-700"
            onClick={(e) => {
              e.stopPropagation();
              if (handleEdit) handleEdit(data);
            }}
            title="Edit Data"
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-red-600 border-red-500 hover:bg-red-50 hover:text-red-700"
            onClick={(e) => {
              e.stopPropagation();
              if (handleDelete) handleDelete(data.id_form_pengajuan); 
            }}
            title="Hapus Data"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    },
  ];

  // === 5. RENDER JSX (BERSIH) ===
  return (
    <div className="px-8 py-6 w-full">
      
      {/* Tabel Data */}
      <Card className="bg-white border border-gray-200 shadow-sm rounded-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            Pengajuan Layanan Antar OPD
          </CardTitle>
          <CardDescription>
            Berikut adalah semua data pengajuan yang masuk dari OPD lain.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table<FormPengajuan>
            data={dataPengajuan}
            columns={columns}
            isLoading={isLoading}
            emptyMessage="Belum ada data pengajuan internal yang masuk."
            onRowClick={handleDetail} 
            handleEdit={handleEdit}
            handleDelete={handleDelete}
          />
        </CardContent>
      </Card>
    </div>
  );
}