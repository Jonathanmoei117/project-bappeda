'use client';

import React, { useState, useEffect } from 'react';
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
import { Eye, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { AlertNotification } from '@/app/ui/Alert';

// --- INTERFACE ---
interface FormPemohon {
  id: number;
  judul: string;
  nama_lengkap: string;
  jenis_layanan: number;
  status_validasi: string;
  created_at: string;
  
  // Relasi untuk Nama Layanan (Sesuai update backend models.go tadi)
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

export default function LayananPublikPage() {
  const router = useRouter();
  const [dataPengajuan, setDataPengajuan] = useState<FormPemohon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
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

  // --- HANDLER DETAIL ---
  const handleDetail = (item: FormPemohon) => {
    // Arahkan ke halaman Detail/Validasi yang sudah kita buat
    // Pastikan path ini sesuai dengan folder file detail kamu
    router.push(`/opd/dashboard/publik/detail/${item.id}`); 
  };

  // --- COLUMNS (DISESUAIKAN DENGAN PERMINTAAN) ---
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
        fieldId: "jenis_layanan", // ID Field (tidak ditampilkan langsung)
        label: "Judul Layanan",
        render: (data) => (
            <span className="text-sm text-gray-600">
                {/* Mengambil nama dari relasi backend. Jika null, tampilkan ID */}
                {data.jenis_pelayanan_detail?.nama_standar || `Layanan #${data.jenis_layanan}`}
            </span>
        )
    },
    // Tetap saya sertakan status agar Admin tahu mana yang belum diproses
    {
      fieldId: "status_validasi",
      label: "Status",
      render: (item) => {
        const status = item.status_validasi;
        let color = "bg-amber-100 text-amber-800 border-amber-200";
        let icon = <Clock className="w-3 h-3 mr-1" />;
        let label = status || "Menunggu";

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
          {/* Hanya Tombol Detail (Mata) */}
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
        <CardContent>
          <Table<FormPemohon>
            data={dataPengajuan}
            columns={columns}
            isLoading={isLoading}
            emptyMessage="Belum ada pengajuan yang masuk."
          />
        </CardContent>
      </Card>
    </div>
  );
}