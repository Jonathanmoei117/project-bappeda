'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import axios from 'axios';
import { 
  ArrowLeft, User, FileText, MapPin, Phone, Mail, 
  CheckCircle, XCircle, Download, Clock 
} from 'lucide-react';

import { Button } from '@/app/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/ui/card';
import { Input } from '@/app/ui/input';
import { Textarea } from '@/app/ui/textarea';
import { Label } from '@/app/ui/label';
import { AlertNotification, AlertQuestion } from '@/app/ui/Alert';

// --- Tipe Data ---
interface FormDetail {
  id: number;
  nama_lengkap: string;
  nik: string;
  alamat: string;
  nomor_hp: string;
  email: string;
  judul: string;
  deskripsi: string;
  dokumen: string; // Path file
  status_validasi: string;
  created_at: string;
  opd?: { nama_opd: string };
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function DetailPengajuanPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id; 

  const [data, setData] = useState<FormDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  // 1. Fetch Data Detail
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        // 🔥 PERBAIKAN 1: Tambahkan <FormDetail> agar tipe data cocok
        const res = await axios.get<FormDetail>(`${apiUrl}/form-pemohon/${id}`);
        setData(res.data);
      } catch (error) {
        console.error("Error fetch detail:", error);
        AlertNotification("Gagal", "Data tidak ditemukan.", "error");
        router.back();
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchData();
  }, [id, router]);

  // 2. Handle Update Status (Validasi)
  const handleValidation = async (newStatus: string) => {
    const actionName = newStatus === "Disetujui" ? "Menyetujui" : "Menolak";
    
    // 🔥 PERBAIKAN 2: Tambahkan parameter ke-5 ("Batal") untuk tombol cancel
    const confirm = await AlertQuestion(
      "Konfirmasi", 
      `Apakah Anda yakin ingin ${actionName} pengajuan ini?`, 
      newStatus === "Disetujui" ? "success" : "warning",
      newStatus === "Disetujui" ? "Ya, Setujui" : "Ya, Tolak",
      "Batal" // <--- Parameter ke-5 yang tadi kurang
    );

    if (!confirm.isConfirmed) return;

    try {
      setIsProcessing(true);
      
      // Pastikan data ada sebelum update
      if (!data) return;

      // Hit endpoint PUT untuk update status
      await axios.put(`${apiUrl}/form-pemohon/${id}`, {
        ...data, 
        status_validasi: newStatus 
      });

      AlertNotification("Berhasil", `Pengajuan telah ${newStatus}`, "success");
      
      // Refresh data lokal
      setData(prev => prev ? { ...prev, status_validasi: newStatus } : null);
    } catch (error) {
      console.error("Gagal update:", error);
      AlertNotification("Gagal", "Terjadi kesalahan saat memproses data.", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  // 3. Helper Download File
  const handleDownload = () => {
    if (!data?.dokumen) return;
    const fileUrl = `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/${data.dokumen}`;
    window.open(fileUrl, '_blank');
  };

  if (isLoading) return <div className="p-8 text-center">Memuat data...</div>;
  if (!data) return <div className="p-8 text-center">Data tidak ditemukan.</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      
      {/* HEADER & NAVIGASI */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => router.back()} className="p-2">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-[#24364B]">Detail Pengajuan</h1>
          <p className="text-gray-500 text-sm">ID Pengajuan: #{data.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* KOLOM KIRI: DATA UTAMA */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-sm border-gray-200">
            <CardHeader className="bg-gray-50 border-b pb-4">
              <CardTitle className="flex items-center text-lg text-[#24364B]">
                <FileText className="w-5 h-5 mr-2 text-[#67A1CA]" />
                Informasi Pengajuan
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <Label className="text-gray-500 text-sm">Judul Kegiatan/Pengajuan</Label>
                <div className="font-semibold text-lg text-gray-800">{data.judul}</div>
              </div>
              <div>
                <Label className="text-gray-500 text-sm">Deskripsi Lengkap</Label>
                <div className="p-3 bg-gray-50 rounded-lg text-gray-700 mt-1 min-h-[100px] whitespace-pre-wrap">
                  {data.deskripsi}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-gray-200">
            <CardHeader className="bg-gray-50 border-b pb-4">
              <CardTitle className="flex items-center text-lg text-[#24364B]">
                <User className="w-5 h-5 mr-2 text-[#67A1CA]" />
                Data Pemohon
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="text-gray-500">Nama Lengkap</Label>
                <Input readOnly value={data.nama_lengkap} className="bg-gray-50 mt-1" />
              </div>
              <div>
                <Label className="text-gray-500">NIK</Label>
                <Input readOnly value={data.nik} className="bg-gray-50 mt-1" />
              </div>
              <div>
                <Label className="text-gray-500 flex items-center gap-2"><Phone size={14}/> No. Handphone</Label>
                <Input readOnly value={data.nomor_hp} className="bg-gray-50 mt-1" />
              </div>
              <div>
                <Label className="text-gray-500 flex items-center gap-2"><Mail size={14}/> Email</Label>
                <Input readOnly value={data.email} className="bg-gray-50 mt-1" />
              </div>
              <div className="md:col-span-2">
                <Label className="text-gray-500 flex items-center gap-2"><MapPin size={14}/> Alamat Domisili</Label>
                <Textarea readOnly value={data.alamat} className="bg-gray-50 mt-1" rows={2} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* KOLOM KANAN: STATUS & AKSI */}
        <div className="space-y-6">
          
          {/* PANEL STATUS */}
          <Card className="shadow-sm border-gray-200">
            <CardHeader className="border-b pb-4">
              <CardTitle className="text-lg">Status & Dokumen</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              
              {/* Status Badge */}
              <div className="text-center">
                <Label className="block text-gray-500 mb-2">Status Saat Ini</Label>
                <div className={`inline-flex items-center px-4 py-2 rounded-full font-bold text-sm border 
                  ${data.status_validasi === 'Disetujui' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 
                    data.status_validasi === 'Ditolak' ? 'bg-red-100 text-red-700 border-red-200' : 
                    'bg-amber-100 text-amber-700 border-amber-200'}`}>
                  {data.status_validasi === 'Disetujui' && <CheckCircle className="w-4 h-4 mr-2"/>}
                  {data.status_validasi === 'Ditolak' && <XCircle className="w-4 h-4 mr-2"/>}
                  {(!['Disetujui', 'Ditolak'].includes(data.status_validasi)) && <Clock className="w-4 h-4 mr-2"/>}
                  {data.status_validasi || 'Menunggu'}
                </div>
              </div>

              {/* Tombol Dokumen */}
              <div>
                <Label className="block text-gray-500 mb-2">Dokumen Pendukung</Label>
                {data.dokumen ? (
                  <Button 
                    onClick={handleDownload}
                    className="w-full bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200"
                    variant="outline"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Lihat / Unduh File
                  </Button>
                ) : (
                  <div className="text-sm text-gray-400 italic text-center border p-2 rounded bg-gray-50">
                    Tidak ada dokumen
                  </div>
                )}
              </div>

            </CardContent>
          </Card>

          {/* PANEL AKSI VALIDASI */}
          <Card className="shadow-lg border-0 bg-white ring-1 ring-gray-200">
            <CardHeader className="bg-[#24364B] text-white rounded-t-lg py-4">
              <CardTitle className="text-md flex items-center">
                <CheckCircle className="w-5 h-5 mr-2" />
                Validasi Pengajuan
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-3">
              <p className="text-sm text-gray-600 mb-2">
                Silakan verifikasi data pemohon sebelum memberikan keputusan.
              </p>
              
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  onClick={() => handleValidation('Disetujui')}
                  disabled={isProcessing || data.status_validasi === 'Disetujui'}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Setujui
                </Button>

                <Button 
                  onClick={() => handleValidation('Ditolak')}
                  disabled={isProcessing || data.status_validasi === 'Ditolak'}
                  className="w-full bg-red-600 hover:bg-red-700 text-white"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Tolak
                </Button>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}