'use client';

// Import React dan hook
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Cookies from 'js-cookie';

// 1. Impor komponen Table kustom Anda dan interfacenya
import { Table, type Columns } from '@/components/table/table';

// 2. Impor komponen UI lainnya
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/app/ui/card';
import { Button } from '@/app/ui/button';
import { Eye, Edit, Trash2 } from 'lucide-react';

// 3. Impor FUNGSI ALERT KUSTOM ANDA
import { AlertNotification, AlertQuestion } from '@/app/ui/Alert'; // <-- Pastikan path ini benar

// 4. Tipe data untuk 'FormPemohon'
interface FormPemohon {
  id: number;
  judul: string;
  nama_lengkap: string;
  jenis_layanan: number;
  status_validasi: string;
  created_at: string;
  // Ini adalah data nested (bertingkat) dari backend
  user_opd_input: {
    opd: {
      nama_opd: string;
    }
  };
  // 'nama_opd: string;' bisa Anda hapus
}

// 5. Fungsi helper untuk Jenis Layanan
const formatJenisLayanan = (jenis: string) => {
  switch (jenis) {
    case "1": return "Permohonan Izin";
    case "2": return "Pengaduan";
    case "3": return "Permintaan Informasi";
    case "99": return "Lainnya";
    default: return jenis;
  }
};

// 6. Fungsi helper untuk Status
const formatStatus = (status: string | null | undefined) => {
  // Tambahkan 'guard clause' untuk data kosong
  if (!status) {
    return <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Unknown</span>;
  }
  let className = "px-2 py-0.5 rounded-full text-xs font-medium ";
  switch (status.toLowerCase()) {
    case "menunggu":
      className += "bg-yellow-100 text-yellow-800";
      break;
    case "diproses":
      className += "bg-blue-100 text-blue-800";
      break;
    case "selesai":
      className += "bg-green-100 text-green-800";
      break;
    case "ditolak":
      className += "bg-red-100 text-red-800";
      break;
    default:
      className += "bg-gray-100 text-gray-800";
  }
  return <span className={className}>{status}</span>;
};

//===============
// Helper, Tipe data, dll.
//===============
interface UserCookie {
  id: number;
  id_opd: number;
}
interface ApiFormPemohonResponse {
  data: FormPemohon[];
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
// +++++++++++++++++++++++++++++++++++++++++++++++++++++++
// === DATA DUMMY DIHAPUS ===
// +++++++++++++++++++++++++++++++++++++++++++++++++++++++


export default function LayananPublikPage() {
  
  // === 1. STATE ===
  const router = useRouter();
  const [dataPengajuan, setDataPengajuan] = useState<FormPemohon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  // === 2. USE EFFECT (SEKARANG MENGGUNAKAN API ASLI) ===
  useEffect(() => {
    /* // --- KODE DUMMY (Dimatikan) ---
    const fetchDummyData = () => {
      setIsLoading(true);
      setTimeout(() => {
        setDataPengajuan(dummyDataPengajuan); 
        setIsLoading(false); 
      }, 1500); 
    };
    fetchDummyData();
    */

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
        const response = await axios.get<ApiFormPemohonResponse>(
          `${apiUrl}/form-pemohon/opd/${idOpd}`, 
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
  
  // (Handler ini untuk tombol Edit)
  const handleEdit = (item: FormPemohon) => {
    console.log("Aksi Edit (data):", item);
    // AlertNotification( "Mode Edit", ... ); // Dimatikan sementara
    router.push(`/dashboard/layanan-publik/${item.id}/edit`)
  };

  // (Handler ini untuk tombol Hapus)
  const handleDelete = (id: number) => {
    console.log("Aksi Hapus (ID):", id);
    
    // (Logika AlertQuestion dimatikan sementara)
    // const result = await AlertQuestion( ... );
    // if (result.isConfirmed) {
    //   AlertNotification( "Berhasil Dihapus", ... );
    // }
  };

  // (Handler ini untuk klik baris / tombol Detail)
  const handleDetail = (item: FormPemohon) => {
    console.log("Aksi Detail (data):", item);
    // AlertNotification( "Membuka Detail", ... ); // Dimatikan sementara
    router.push(`/dashboard/layanan-publik/${item.id}`);
  };


  // === 4. DEFINISI KOLOM ===
  const columns: Columns<FormPemohon>[] = [
    {
      fieldId: "no",
      label: "No.",
      render: (data, e, d, rowIndex) => <span>{rowIndex! + 1}</span>
    },
    {
      fieldId: "judul",
      label: "Judul Pengajuan",
      render: (data) => <span className="font-semibold">{data.judul}</span>
    },
    {
      fieldId: "nama_lengkap",
      label: "Nama Pemohon",
    },
    {
      fieldId: "nama_opd",
      label: "OPD Tujuan",
      render: (data) => <span>{data.user_opd_input?.opd?.nama_opd || 'N/A'}</span>
    },
    {
      fieldId: "jenis_layanan",
      label: "Jenis Layanan",
      render: (data) => <span>{formatJenisLayanan(String(data.jenis_layanan))}</span>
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
            // onClick={(e) => { e.stopPropagation(); handleDetail(data); }}
            title="Lihat Detail"
            disabled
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
              if (handleDelete) handleDelete(data.id);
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
      
      {/* Tombol demo sudah dihapus */}

      {/* Tabel Data */}
      <Card className="bg-white border border-gray-200 shadow-sm rounded-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            Data Pengajuan Pelayanan Publik
          </CardTitle>
          <CardDescription>
            Berikut adalah semua data pengajuan yang masuk dari masyarakat.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table<FormPemohon>
            data={dataPengajuan}
            columns={columns}
            isLoading={isLoading}
            emptyMessage="Belum ada data pengajuan yang masuk."
            // onRowClick={handleDetail} 
            handleEdit={handleEdit}
            handleDelete={handleDelete}
          />
        </CardContent>
      </Card>
    </div>
  );
}