"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Search, House, Plus, Save, X, Database, Trash2
} from "lucide-react";

import { Card, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";
import { Table, type Columns } from "@/components/table/table";
import { AlertNotification } from "@/app/ui/Alert";
import { createPortal } from "react-dom";

// --- TIPE DATA SESUAI BACKEND ---
interface MasterOpd {
  id: number;
  nomor: string;
  nama_perangkat_daerah: string;
  kode_perangkat_daerah: string;
  urusan: string;
  kode_urusan: string;
  bidang_urusan: string;
  kode_bidang: string; 
  alamat_kantor: string;
  alamat_website: string;
  nomor_telepon: string;
  nama_kepala: string;
  created_at: string;
}

interface ApiResponse {
  data: MasterOpd[];
  message?: string;
}

export default function MasterDataPage() {
  const [dataMaster, setDataMaster] = useState<MasterOpd[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [isLoading, setIsLoading] = useState(false);

  // State Modal Tambah
  const [isModalOpen, setIsModalOpen] = useState(false);

  // [UPDATE] State Error sekarang berupa Object (untuk error per kolom)
  const [errors, setErrors] = useState<Record<string, string>>({});

  // State Form Data
  const [formData, setFormData] = useState({
    nomor: "",
    nama_perangkat_daerah: "",
    kode_perangkat_daerah: "",
    urusan: "",
    kode_urusan: "",
    bidang_urusan: "",
    kode_bidang: "",
    alamat_kantor: "",
    alamat_website: "",
    nomor_telepon: "",
    nama_kepala: "",
  });

  // State Modal Hapus
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [dataToDelete, setDataToDelete] = useState<MasterOpd | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  // --- FETCH DATA ---
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get<ApiResponse>(`${apiUrl}/master-opd`, {
        withCredentials: true,
      });
      setDataMaster(response.data.data || []);
    } catch (error) {
      console.error("Gagal mengambil data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [apiUrl]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // --- HANDLE INPUT CHANGE ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let finalValue = value;

    // Filter Angka Saja
    if (["nomor", "kode_urusan", "nomor_telepon"].includes(name)) {
        finalValue = value.replace(/[^0-9]/g, "");
    }

    // Filter Angka & Titik
    if (["kode_perangkat_daerah", "kode_bidang"].includes(name)) {
        finalValue = value.replace(/[^0-9.]/g, "");
    }

    setFormData((prev) => ({ ...prev, [name]: finalValue }));

    // [UPDATE] Hapus pesan error kolom tersebut saat user mengetik
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // --- HANDLE SIMPAN (VALIDASI SEMUA KOLOM) ---
  const handleSimpan = async () => {
    // 1. Cek Kolom Kosong
    const newErrors: Record<string, string> = {};
    
    // Loop semua key di formData, jika kosong masukkan ke errors
    Object.keys(formData).forEach((key) => {
      const val = formData[key as keyof typeof formData];
      if (!val || val.trim() === "") {
        newErrors[key] = "Wajib diisi";
      }
    });

    // Jika ada error, set state dan stop proses
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // AlertNotification("Gagal", "Mohon lengkapi semua data", "error"); // Opsional
      return; 
    }

    setIsLoading(true);
    try {
      await axios.post(
        `${apiUrl}/master-opd`,
        formData,
        { withCredentials: true }
      );

      AlertNotification("Berhasil", "Data Perangkat Daerah berhasil ditambahkan", "success");
      
      // Reset Form & Error
      setFormData({
        nomor: "",
        nama_perangkat_daerah: "",
        kode_perangkat_daerah: "",
        urusan: "",
        kode_urusan: "",
        bidang_urusan: "",
        kode_bidang: "",
        alamat_kantor: "",
        alamat_website: "",
        nomor_telepon: "",
        nama_kepala: "",
      });
      setErrors({});
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      console.error("Gagal menyimpan:", error);
      AlertNotification("Gagal", "Terjadi kesalahan server", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // --- HAPUS DATA ---
  const openDeleteModal = (data: MasterOpd) => {
    setDataToDelete(data);
    setIsDeleteModalOpen(true);
  };

  const handleExecuteDelete = async () => {
    if (!dataToDelete) return;

    setIsLoading(true);
    try {
      await axios.delete(`${apiUrl}/master-opd/${dataToDelete.id}`, { withCredentials: true });
      AlertNotification("Berhasil", "Data berhasil dihapus", "success");
      setIsDeleteModalOpen(false);
      setDataToDelete(null);
      fetchData();
    } catch (error) {
      console.error(error);
      AlertNotification("Gagal", "Gagal menghapus data", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // --- SEARCH & PAGINATION ---
  const filteredData = useMemo(() => {
    let result = dataMaster;
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter((item) =>
        item.nama_perangkat_daerah.toLowerCase().includes(lowerQuery) ||
        item.kode_perangkat_daerah.toLowerCase().includes(lowerQuery)
      );
    }
    return result;
  }, [dataMaster, searchQuery]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const handlePageChange = (page: number) => setCurrentPage(page);

  // --- KOLOM TABEL ---
  const columns: Columns<MasterOpd>[] = [
    {
      fieldId: "no", 
      label: "NO URUT",
      render: (_, __, ___, rowIndex) => (
        <span className="text-gray-700 font-medium">
          {(currentPage - 1) * itemsPerPage + (rowIndex || 0) + 1}
        </span>
      ),
    },
    {
      fieldId: "kode_perangkat_daerah",
      label: "KODE OPD",
      render: (data) => <span className="font-mono text-sm">{data.kode_perangkat_daerah}</span>,
    },
    {
      fieldId: "nama_perangkat_daerah",
      label: "NAMA PERANGKAT DAERAH",
      render: (data) => (
        <span className="text-gray-800 font-semibold">{data.nama_perangkat_daerah}</span>
      ),
    },
    {
      fieldId: "nama_kepala",
      label: "KEPALA OPD",
      render: (data) => <span className="text-gray-600">{data.nama_kepala}</span>,
    },
    {
      fieldId: "aksi",
      label: "AKSI",
      render: (data) => (
        <div className="flex justify-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-red-500 hover:text-red-700 hover:bg-red-50"
            onClick={() => openDeleteModal(data)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-2 min-h-screen w-full relative">
      {/* --- BREADCRUMB --- */}
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black">
                <House className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Master Data OPD
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* --- HEADER --- */}
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-3">
          Master Perangkat Daerah
        </h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">
          Kelola data referensi Organisasi Perangkat Daerah (OPD).
        </p>
      </div>

      {/* --- TABLE CARD --- */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <Card className="border border-gray-200 shadow-sm bg-white rounded-xl overflow-hidden">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 w-full">
              <div className="relative w-full sm:w-[300px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Cari nama OPD..."
                  className="pl-10 h-10 w-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="w-full sm:w-auto flex justify-end">
                <Button
                  onClick={() => setIsModalOpen(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white gap-2 shadow-md h-10 px-6"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Data
                </Button>
              </div>
            </div>

            <div className="rounded-lg border border-gray-100 overflow-hidden">
              <Table<MasterOpd>
                data={currentItems}
                columns={columns}
                isLoading={isLoading}
                emptyMessage="Belum ada data perangkat daerah."
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                itemsPerPage={itemsPerPage}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* ======================================================= */}
      {/* === MODAL 1: TAMBAH DATA === */}
      {/* ======================================================= */}
      {isModalOpen && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden relative"
          >
            {/* Header Modal */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h3 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
                <Database className="w-5 h-5 text-blue-600" />
                Tambah Perangkat Daerah
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setErrors({});
                }}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body Modal - Scrollable */}
            <div className="p-6 overflow-y-auto custom-scrollbar">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                
                {/* --- KOLOM KIRI --- */}
                <div className="space-y-4">
                   {/* 1. Nomor */}
                   <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Nomor <span className="text-xs text-gray-400">(Angka)</span></label>
                    <Input name="nomor" placeholder="Contoh: 1" value={formData.nomor} onChange={handleInputChange} />
                    {errors.nomor && <p className="text-red-500 text-[11px] mt-0.5 ml-1">* {errors.nomor}</p>}
                  </div>

                  {/* 2. Nama Perangkat Daerah */}
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Nama Perangkat Daerah</label>
                    <Input name="nama_perangkat_daerah" placeholder="Dinas Komunikasi..." value={formData.nama_perangkat_daerah} onChange={handleInputChange} />
                    {errors.nama_perangkat_daerah && <p className="text-red-500 text-[11px] mt-0.5 ml-1">* {errors.nama_perangkat_daerah}</p>}
                  </div>

                  {/* 3. Kode Perangkat Daerah */}
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Kode Perangkat Daerah</label>
                    <Input name="kode_perangkat_daerah" placeholder="2.16.0.00.0.00.01" value={formData.kode_perangkat_daerah} onChange={handleInputChange} />
                    {errors.kode_perangkat_daerah && <p className="text-red-500 text-[11px] mt-0.5 ml-1">* {errors.kode_perangkat_daerah}</p>}
                  </div>

                  {/* 4. Urusan */}
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Urusan</label>
                    <Input name="urusan" placeholder="Urusan Pemerintahan Wajib..." value={formData.urusan} onChange={handleInputChange} />
                    {errors.urusan && <p className="text-red-500 text-[11px] mt-0.5 ml-1">* {errors.urusan}</p>}
                  </div>

                  {/* 5. Kode Urusan */}
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Kode Urusan</label>
                    <Input name="kode_urusan" placeholder="2" value={formData.kode_urusan} onChange={handleInputChange} />
                    {errors.kode_urusan && <p className="text-red-500 text-[11px] mt-0.5 ml-1">* {errors.kode_urusan}</p>}
                  </div>
                </div>

                {/* --- KOLOM KANAN --- */}
                <div className="space-y-4">
                  {/* 6. Bidang Urusan */}
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Bidang Urusan</label>
                    <Input name="bidang_urusan" placeholder="KOMUNIKASI DAN INFORMATIKA" value={formData.bidang_urusan} onChange={handleInputChange} />
                    {errors.bidang_urusan && <p className="text-red-500 text-[11px] mt-0.5 ml-1">* {errors.bidang_urusan}</p>}
                  </div>

                  {/* 7. Kode (Bidang) */}
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Kode (Bidang)</label>
                    <Input name="kode_bidang" placeholder="2.16" value={formData.kode_bidang} onChange={handleInputChange} />
                    {errors.kode_bidang && <p className="text-red-500 text-[11px] mt-0.5 ml-1">* {errors.kode_bidang}</p>}
                  </div>

                  {/* 8. Alamat Kantor */}
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Alamat Kantor</label>
                    <Input name="alamat_kantor" placeholder="Jl. Pahlawan No..." value={formData.alamat_kantor} onChange={handleInputChange} />
                    {errors.alamat_kantor && <p className="text-red-500 text-[11px] mt-0.5 ml-1">* {errors.alamat_kantor}</p>}
                  </div>

                  {/* 9. Alamat Website */}
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Alamat Website</label>
                    <Input name="alamat_website" placeholder="https://diskominfo..." value={formData.alamat_website} onChange={handleInputChange} />
                    {errors.alamat_website && <p className="text-red-500 text-[11px] mt-0.5 ml-1">* {errors.alamat_website}</p>}
                  </div>

                  {/* 10. Nomor Telepon */}
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-gray-700">Nomor Telepon</label>
                    <Input name="nomor_telepon" placeholder="035146xxxx" value={formData.nomor_telepon} onChange={handleInputChange} />
                    {errors.nomor_telepon && <p className="text-red-500 text-[11px] mt-0.5 ml-1">* {errors.nomor_telepon}</p>}
                  </div>
                </div>

                {/* --- FULL WIDTH (Nama Kepala) --- */}
                <div className="md:col-span-2 space-y-1 mt-2">
                    <label className="text-sm font-medium text-gray-700">Nama Kepala Perangkat Daerah</label>
                    <Input name="nama_kepala" placeholder="Nama Lengkap beserta gelar" value={formData.nama_kepala} onChange={handleInputChange} />
                    {errors.nama_kepala && <p className="text-red-500 text-[11px] mt-0.5 ml-1">* {errors.nama_kepala}</p>}
                </div>

              </div>
              
            </div>

            {/* Footer Modal */}
            <div className="flex justify-end items-center gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100 mt-auto">
              <Button
                variant="default"
                onClick={() => {
                  setIsModalOpen(false);
                  setErrors({});
                }}
                className="bg-red-600 hover:bg-red-700 text-white border-0"
              >
                Batal
              </Button>

              <Button
                onClick={handleSimpan}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
              >
                {isLoading ? "Menyimpan..." : (<><Save className="w-4 h-4" /> Simpan Data</>)}
              </Button>
            </div>
          </motion.div>
        </div>,
        document.body
      )}

      {/* ======================================================= */}
      {/* === MODAL 2: KONFIRMASI HAPUS === */}
      {/* ======================================================= */}
        {isDeleteModalOpen && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-xl shadow-2xl w-full max-w-[400px] overflow-hidden relative"
          >
            <div className="p-6 text-center">
              <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-7 h-7 text-red-600" />
              </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2">Hapus Data?</h3> 
                <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                    Apakah Anda yakin ingin menghapus data <br/>
                    <span className="font-bold text-gray-800">{`"${dataToDelete?.nama_perangkat_daerah}"`}</span>?
                    <br/>Tindakan ini tidak dapat dibatalkan.
                </p>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  onClick={() => setIsDeleteModalOpen(false)}
                  disabled={isLoading}
                  className="w-full border-gray-300 text-gray-700 justify-center hover:bg-gray-50 h-10"
                >
                  Batal
                </Button>

                <Button
                  onClick={handleExecuteDelete}
                  disabled={isLoading}
                  className="w-full bg-red-600 hover:bg-red-700 text-white justify-center h-10 border-0"
                >
                  {isLoading ? "..." : "Ya, Hapus"}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>,
        document.body
      )}
    </div>
  );
}