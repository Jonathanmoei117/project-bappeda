"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { Toaster } from "react-hot-toast";
import { Search, Pencil, UserCog, Plus, FileText } from "lucide-react";

// Components
import { Card, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";
import { AlertNotification } from "@/app/ui/Alert";
import { Table, type Columns } from "@/components/table/table";

// Import Type
import { Pegawai } from "@/types/layanan";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function DataKepegawaianPage() {
  const [dataPegawai, setDataPegawai] = useState<Pegawai[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null); 
  
  const [formData, setFormData] = useState({
    nama: "",    
    jabatan: "",
    nip: "",
  });

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [detailData, setDetailData] = useState<Pegawai | null>(null);

  const getIdOpdFromCookie = () => {
    try {
      const cookie = Cookies.get("user_info");
      if (!cookie) return null;
      return JSON.parse(cookie)?.id_opd;
    } catch { return null; }
  };

  const fetchData = useCallback(async () => {
    const idOpd = getIdOpdFromCookie();
    if (!idOpd) { setIsLoading(false); return; }

    setIsLoading(true);
    try {
      const response = await axios.get<{ data: Pegawai[] }>(`${apiUrl}/pegawai/opd/${idOpd}`, { withCredentials: true });
      setDataPegawai(response.data.data || []);
    } catch (error) {
      console.error(error);
      AlertNotification("Gagal", "Tidak dapat memuat data.", "error");
    } finally {
      setIsLoading(false);
    }
  }, []); 
  useEffect(() => { fetchData(); }, [fetchData]);

  // --- HANDLERS ---
  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ nama: "", jabatan: "", nip: "" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Pegawai) => {
    setEditingId(item.id_user_opd);
    setFormData({
      nama: item.nama,
      jabatan: item.jabatan,
      nip: item.nip,
    });
    setIsModalOpen(true);
  };

  const handleOpenDetail = (item: Pegawai) => {
    setDetailData(item);
    setIsDetailOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const idOpd = getIdOpdFromCookie();
    
    try {
      const payload = { ...formData, id_opd: idOpd };

      if (editingId) {
        await axios.put(`${apiUrl}/pegawai/${editingId}`, payload, { withCredentials: true });
        AlertNotification("Berhasil", "Data diperbarui.", "success");
      } else {
        await axios.post(`${apiUrl}/pegawai`, payload, { withCredentials: true });
        AlertNotification("Berhasil", "Pegawai ditambahkan.", "success");
      }
      setIsModalOpen(false);
      fetchData(); 
    } catch (error) {
      console.error(error);
      AlertNotification("Gagal", "Gagal menyimpan.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredData = useMemo(() => {
    if (!searchQuery) return dataPegawai;
    const lower = searchQuery.toLowerCase();
    return dataPegawai.filter(item => 
      item.nama.toLowerCase().includes(lower) || 
      item.jabatan.toLowerCase().includes(lower) ||
      (item.nip && item.nip.toLowerCase().includes(lower))
    );
  }, [dataPegawai, searchQuery]);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const columns: Columns<Pegawai>[] = [
    {
      fieldId: "no", label: "NO",
      render: (_, __, ___, index) => <span className="text-center">{(currentPage - 1) * itemsPerPage + (index || 0) + 1}</span>,
    },
    {
      fieldId: "nama", label: "NAMA KEPEGAWAIAN", 
      render: (item) => <span className="font-semibold text-gray-900">{item.nama}</span>,
    },
    {
      fieldId: "jabatan", label: "JABATAN",
      render: (item) => <span className="text-gray-700">{item.jabatan}</span>,
    },
    {
      fieldId: "nip", label: "NIP",
      render: (item) => <span className="text-sm text-gray-600 font-mono">{item.nip}</span>,
    },
    {
      fieldId: "aksi",
      label: "AKSI",
      className: "w-[1%] whitespace-nowrap",
      render: (item) => {
        return (
          <div className="flex items-center justify-start gap-2">
            {/* Tombol Detail (Style Baru) */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleOpenDetail(item)}
              className="px-3.5 py-1.5 h-9 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border border-gray-300 transition-all shadow-sm flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" /> Detail
            </Button>

            {/* Tombol Ubah (Hapus dihapus) */}
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => handleOpenEdit(item)} 
              title="Ubah" 
              className="h-9 px-3.5 text-yellow-600 border-yellow-200 bg-yellow-50 hover:bg-yellow-100"
            >
              <Pencil className="w-4 h-4 mr-1" /> Ubah
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="p-4 md:p-6 min-h-screen w-full bg-gray-50/50">
      <Toaster position="top-center" />
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2"><UserCog className="w-5 h-5" /> Dashboard</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage className="font-bold">Data Kepegawaian</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <Card className="rounded-xl shadow-sm border border-gray-200 bg-white">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
            <div className="relative w-full md:w-[350px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input placeholder="Cari Nama / Jabatan..." className="pl-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <Button onClick={handleOpenAdd} className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="w-4 h-4 mr-2" /> Tambah Pegawai
            </Button>
          </div>

          <div className="rounded-lg border border-gray-200 overflow-hidden">
             <Table<Pegawai> 
                data={currentItems} columns={columns} totalDataCount={filteredData.length}
                isLoading={isLoading} currentPage={currentPage} totalPages={totalPages}
                itemsPerPage={itemsPerPage} onPageChange={setCurrentPage}
                emptyMessage="Belum ada data pegawai."
             />
          </div>
        </CardContent>
      </Card>

      {/* MODAL FORM (ADD / EDIT) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-transparent backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            
            {/* JUDUL DIHAPUS DISINI */}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold">Nama Kepegawaian</label>
                <Input value={formData.nama} onChange={(e) => setFormData({...formData, nama: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">Jabatan</label>
                <Input value={formData.jabatan} onChange={(e) => setFormData({...formData, jabatan: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold">NIP</label>
                <Input value={formData.nip} onChange={(e) => setFormData({...formData, nip: e.target.value})} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
                <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Menyimpan..." : "Simpan"}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETAIL (TRANSPARAN BACKDROP & NO TOP BAR) */}
      {isDetailOpen && detailData && (
        // Overlay dibuat transparan (bg-transparent) dengan sedikit blur agar tetap fokus
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-transparent backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 space-y-4 border border-gray-100">
            {/* Top Bar Dihilangkan */}
            
            {/* Isi Popup */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 space-y-3">
                <div>
                    <span className="text-xs font-bold text-gray-500 tracking-wider">NAMA</span>
                    <p className="text-base font-semibold text-gray-800">{detailData.nama}</p>
                </div>
                <div>
                    <span className="text-xs font-bold text-gray-500 tracking-wider">JABATAN</span>
                    <p className="text-sm text-gray-700">{detailData.jabatan}</p>
                </div>
                <div>
                    <span className="text-xs font-bold text-gray-500 tracking-wider">NIP</span>
                    <p className="text-sm text-gray-700 font-mono bg-white px-2 py-1 rounded border border-gray-200 inline-block mt-1">{detailData.nip}</p>
                </div>
                <div>
                    <span className="text-xs font-bold text-gray-500 tracking-wider">ROLE SYSTEM</span>
                    <p className="text-xs uppercase font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded inline-block ml-2">{detailData.role}</p>
                </div>
            </div>
            
            <div className="flex justify-end pt-2">
                <Button onClick={() => setIsDetailOpen(false)} className="bg-gray-200 hover:bg-gray-300 text-gray-800">
                    Tutup
                </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}