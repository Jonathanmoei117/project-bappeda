"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios"; // Pastikan axios diimport
import { motion } from "framer-motion";
import { 
  Search, House, Plus, Save, X, Database, Trash2 
} from "lucide-react";

import { Card, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";
import { Table, type Columns } from "@/components/table/table";
import { AlertNotification } from "@/app/ui/Alert"; // Pastikan path sesuai
import { createPortal } from "react-dom";

// --- TIPE DATA SESUAI BACKEND ---
interface MasterJabatan {
  id: number;
  id_opd: number;
  nama_jabatan: string;
  created_at: string;
}

// Interface wrapper untuk response API
interface ApiResponse {
  data: MasterJabatan[];
  message?: string; // Opsional, jaga-jaga kalau butuh pesan error/sukses
}

export default function MasterDataPage() {
  const [dataMaster, setDataMaster] = useState<MasterJabatan[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [isLoading, setIsLoading] = useState(false);
  
  // State Modal Tambah
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newJabatan, setNewJabatan] = useState("");
  const [error, setError] = useState("");

  // State Modal Hapus
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [dataToDelete, setDataToDelete] = useState<MasterJabatan | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  // --- FETCH DATA DARI API ---
  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Panggil GET /master-jabatan dengan Tipe Generic <ApiResponse>
      const response = await axios.get<ApiResponse>(`${apiUrl}/master-jabatan`, {
        withCredentials: true, 
      });

      // Sekarang TypeScript tahu bahwa response.data punya properti .data
      setDataMaster(response.data.data || []);
      
    } catch (error) {
      console.error("Gagal mengambil data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Ambil data saat halaman dimuat
  useEffect(() => {
    fetchData();
  }, []);

  // --- HANDLER TAMBAH DATA (POST KE API) ---
  const handleSimpan = async () => {
    // 1. Cek Validasi
    if (!newJabatan.trim()) {
      setError("Nama jabatan tidak boleh kosong!"); // Set pesan error
      return; // Stop proses jika kosong
    }

    setIsLoading(true);
    try {
      await axios.post(
        `${apiUrl}/master-jabatan`,
        { nama_jabatan: newJabatan }, 
        { withCredentials: true }
      );
      
      AlertNotification("Berhasil", "Jabatan berhasil ditambahkan", "success");
      setNewJabatan("");
      setError(""); // Reset error
      setIsModalOpen(false);
      fetchData(); 
    } catch (error) {
      console.error("Gagal menyimpan:", error);
      AlertNotification("Gagal", "Terjadi kesalahan server", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // 1. Fungsi saat tombol tong sampah diklik (Hanya buka modal)
  const openDeleteModal = (data: MasterJabatan) => {
    setDataToDelete(data);
    setIsDeleteModalOpen(true);
  };

  // 2. Fungsi Eksekusi Hapus ke API (Dipanggil dari tombol "Ya, Hapus" di Modal)
  const handleExecuteDelete = async () => {
    if (!dataToDelete) return;

    setIsLoading(true);
    try {
      await axios.delete(`${apiUrl}/master-jabatan/${dataToDelete.id}`, { withCredentials: true });
      
      AlertNotification("Berhasil", "Data berhasil dihapus", "success");
      
      // Reset State & Refresh Data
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

  // Helper untuk reset error saat mengetik
  const handleChangeInput = (e: React.ChangeEvent<HTMLInputElement>) => {
      setNewJabatan(e.target.value);
      if (error) setError(""); // Hilangkan merah saat user mulai mengetik
  };

  // --- LOGIC SEARCH & FILTER ---
  const filteredData = useMemo(() => {
    let result = dataMaster;
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter((item) =>
        item.nama_jabatan.toLowerCase().includes(lowerQuery)
      );
    }
    return result;
  }, [dataMaster, searchQuery]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const handlePageChange = (page: number) => setCurrentPage(page);

  // === DEFINISI KOLOM ===
  const columns: Columns<MasterJabatan>[] = [
    {
      fieldId: "no",
      label: "NO",
      render: (_, __, ___, rowIndex) => (
        <div className="w-full text-center font-medium text-gray-700">
          {(currentPage - 1) * itemsPerPage + (rowIndex || 0) + 1}
        </div>
      ),
    },
    {
      fieldId: "nama_jabatan",
      label: "NAMA JABATAN",
      render: (data) => (
         <span className="text-gray-800 text-sm font-semibold">
           {data.nama_jabatan}
         </span>
      ),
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
                Master Data
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* --- HEADER --- */}
      <div className="text-center mb-8 space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-3">
          Master Data Jabatan
        </h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">
          Kelola daftar referensi jabatan untuk sistem.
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
                  placeholder="Cari jabatan..."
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
                    Tambah Master
                </Button>
              </div>
            </div>

            <div className="rounded-lg border border-gray-100 overflow-hidden">
              <Table<MasterJabatan>
                data={currentItems}
                columns={columns}
                isLoading={isLoading}
                emptyMessage="Belum ada data jabatan."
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
            className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative"
          >
            {/* Header Modal */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 bg-gray-50">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <Database className="w-4 h-4 text-blue-600" />
                    Tambah Jabatan Baru
                </h3>
                <button 
                    onClick={() => {
                        setIsModalOpen(false);
                        setError("");
                    }}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Body Modal */}
            <div className="p-6 space-y-4">
                <div className="space-y-2">
                    <label className={`text-sm font-medium ${error ? "text-red-600" : "text-gray-700"}`}>
                        Nama Jabatan
                    </label>
                    <Input 
                        placeholder="Contoh: Kepala Bidang Perencanaan"
                        value={newJabatan}
                        onChange={handleChangeInput}
                        className={`w-full transition-all ${
                            error 
                            ? "border-red-500 focus-visible:ring-red-500 bg-red-50 placeholder:text-red-300" 
                            : ""
                        }`}
                        autoFocus
                    />
                    {error && (
                        <p className="text-xs text-red-600 font-medium animate-pulse">
                            * {error}
                        </p>
                    )}
                </div>
            </div>

            {/* Footer Modal */}
            <div className="flex justify-end items-center gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
                <Button 
                    variant="default"
                    onClick={() => {
                        setIsModalOpen(false);
                        setError("");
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
                    {isLoading ? "Menyimpan..." : ( <><Save className="w-4 h-4" /> Tambahkan</> )}
                </Button>
            </div>
          </motion.div>
        </div>,
        document.body
      )}

      {/* ======================================================= */}
      {/* === MODAL 2: KONFIRMASI HAPUS (MERAH) === */}
      {/* ======================================================= */}
{isDeleteModalOpen && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            // [FIX 1] Ukuran diperlebar sedikit agar lega (max-w-[400px])
            className="bg-white rounded-xl shadow-2xl w-full max-w-[400px] overflow-hidden relative"
          >
            
            <div className="p-6 text-center">
                {/* Ikon Warning */}
                <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Trash2 className="w-7 h-7 text-red-600" />
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2">Hapus Jabatan?</h3>
                
                <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                    Apakah Anda yakin ingin menghapus jabatan <br/>
                    <span className="font-bold text-gray-800">"{dataToDelete?.nama_jabatan}"</span>? 
                    <br/>Tindakan ini tidak dapat dibatalkan.
                </p>

                {/* [FIX 2] Gunakan GRID agar tombol terbagi rata 50:50 */}
                <div className="grid grid-cols-2 gap-3">
                    <Button 
                        variant="outline"
                        onClick={() => setIsDeleteModalOpen(false)}
                        disabled={isLoading}
                        // [FIX 3] Tambah 'justify-center' agar teks di tengah
                        className="w-full border-gray-300 text-gray-700 justify-center hover:bg-gray-50 h-10"
                    >
                        Batal
                    </Button>

                    <Button 
                        onClick={handleExecuteDelete}
                        disabled={isLoading} 
                        // [FIX 3] Tambah 'justify-center' agar teks di tengah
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