"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Check, X, Eye, Download, Filter, Search } from "lucide-react";

interface Pengajuan {
  id_pengajuan: number;
  judul_kegiatan: string;
  deskripsi: string;
  tanggal_mulai: string;
  tanggal_selesai: string;
  nama_pemohon: string;
  instansi_pemohon: string;
  nip_pemohon?: string;
  status: string;
  berkas_url?: string;
  created_at: string;
  jenis_pelayanan?: {
    nama_standar: string;
  };
  opd?: {
    nama_opd: string;
  };
}

interface ApiResponse {
  data: Pengajuan[];
  message?: string;
}

export default function PemdaDashboardPage() {
  const [pengajuanList, setPengajuanList] = useState<Pengajuan[]>([]);
  const [filteredList, setFilteredList] = useState<Pengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("semua");
  const [selectedPengajuan, setSelectedPengajuan] = useState<Pengajuan | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationType, setValidationType] = useState<"terima" | "tolak">("terima");
  const [alasanPenolakan, setAlasanPenolakan] = useState("");

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  useEffect(() => {
    fetchPengajuan();
  }, []);

  useEffect(() => {
    filterData();
  }, [searchTerm, filterStatus, pengajuanList]);

  const fetchPengajuan = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get<ApiResponse>(`${apiUrl}/pengajuan`, {
        withCredentials: true,
      });
      setPengajuanList(response.data.data || []);
    } catch (error: any) {
      toast.error("Gagal memuat data pengajuan");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterData = () => {
    let filtered = [...pengajuanList];

    if (searchTerm) {
      filtered = filtered.filter((item) =>
        item.judul_kegiatan.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.nama_pemohon.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.instansi_pemohon.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.opd?.nama_opd.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== "semua") {
      filtered = filtered.filter((item) => item.status === filterStatus);
    }

    setFilteredList(filtered);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
      pending: { bg: "bg-yellow-100", text: "text-yellow-800", label: "Menunggu" },
      diproses: { bg: "bg-blue-100", text: "text-blue-800", label: "Diproses" },
      selesai: { bg: "bg-green-100", text: "text-green-800", label: "Selesai" },
      ditolak: { bg: "bg-red-100", text: "text-red-800", label: "Ditolak" },
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`px-3 py-1 text-xs font-semibold border-2 border-black ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const handleValidation = (pengajuan: Pengajuan, type: "terima" | "tolak") => {
    setSelectedPengajuan(pengajuan);
    setValidationType(type);
    setShowValidationModal(true);
    setAlasanPenolakan("");
  };

  const confirmValidation = async () => {
    if (!selectedPengajuan) return;
    
    if (validationType === "tolak" && !alasanPenolakan.trim()) {
      toast.error("Alasan penolakan harus diisi!");
      return;
    }

    setIsValidating(true);
    
    try {
      const newStatus = validationType === "terima" ? "diproses" : "ditolak";
      const payload: any = {
        status: newStatus,
      };

      if (validationType === "tolak") {
        payload.alasan_penolakan = alasanPenolakan;
      }

      await axios.put(
        `${apiUrl}/pengajuan/${selectedPengajuan.id_pengajuan}`,
        payload,
        { withCredentials: true }
      );

      toast.success(
        validationType === "terima" 
          ? "Pengajuan berhasil diterima!" 
          : "Pengajuan berhasil ditolak!"
      );

      setShowValidationModal(false);
      setSelectedPengajuan(null);
      fetchPengajuan();
    } catch (error: any) {
      toast.error("Gagal memvalidasi pengajuan: " + (error.response?.data?.error || error.message));
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-black mb-2">
            Laporan Pengajuan Layanan
          </h1>
          <p className="text-gray-600">
            Kelola dan validasi pengajuan layanan dari OPD
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {[
            { 
              label: "Total Pengajuan", 
              value: pengajuanList.length,
            },
            { 
              label: "Menunggu Validasi", 
              value: pengajuanList.filter(p => p.status === "pending").length,
            },
            { 
              label: "Diterima", 
              value: pengajuanList.filter(p => p.status === "diproses" || p.status === "selesai").length,
            },
            { 
              label: "Ditolak", 
              value: pengajuanList.filter(p => p.status === "ditolak").length,
            },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="border-2 border-black shadow-none">
                <CardContent className="p-4">
                  <p className="text-sm text-gray-600 font-medium">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-bold text-black mt-2">
                    {stat.value}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <Card className="border-2 border-black shadow-none mb-6">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari judul, pemohon, atau OPD..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border-2 border-black focus:ring-0 focus:ring-offset-0"
                />
              </div>

              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border-2 border-black focus:ring-0 focus:ring-offset-0 appearance-none"
                >
                  <option value="semua">Semua Status</option>
                  <option value="pending">Menunggu Validasi</option>
                  <option value="diproses">Diterima/Diproses</option>
                  <option value="selesai">Selesai</option>
                  <option value="ditolak">Ditolak</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card className="border-2 border-black shadow-none">
          <CardHeader className="border-b-2 border-black">
            <CardTitle className="text-xl font-bold text-black">
              Daftar Pengajuan Layanan
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center text-gray-600">
                Memuat data...
              </div>
            ) : filteredList.length === 0 ? (
              <div className="p-8 text-center text-gray-600">
                Tidak ada data pengajuan
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b-2 border-black">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-bold text-black uppercase">No</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-black uppercase">Judul Kegiatan</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-black uppercase">OPD</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-black uppercase">Pemohon</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-black uppercase">Periode</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-black uppercase">Status</th>
                      <th className="px-4 py-3 text-center text-xs font-bold text-black uppercase">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-gray-200">
                    {filteredList.map((item, index) => (
                      <tr key={item.id_pengajuan} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-900">{index + 1}</td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-semibold text-black">{item.judul_kegiatan}</div>
                          <div className="text-xs text-gray-600">{item.jenis_pelayanan?.nama_standar || "-"}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{item.opd?.nama_opd || "-"}</td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-900">{item.nama_pemohon}</div>
                          <div className="text-xs text-gray-600">{item.instansi_pemohon}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-xs text-gray-900">
                            <div>{formatDate(item.tanggal_mulai)}</div>
                            <div className="text-gray-600">s/d</div>
                            <div>{formatDate(item.tanggal_selesai)}</div>
                          </div>
                        </td>
                        <td className="px-4 py-3">{getStatusBadge(item.status)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2 justify-center">
                            <button
                              onClick={() => setSelectedPengajuan(item)}
                              className="p-2 border-2 border-black hover:bg-black hover:text-white transition-colors"
                              title="Lihat Detail"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {item.berkas_url && (
                              <button
                                onClick={() => window.open(item.berkas_url, "_blank")}
                                className="p-2 border-2 border-black hover:bg-black hover:text-white transition-colors"
                                title="Download Berkas"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            )}
                            {item.status === "pending" && (
                              <>
                                <button
                                  onClick={() => handleValidation(item, "terima")}
                                  className="p-2 border-2 border-black bg-green-50 hover:bg-green-600 hover:text-white transition-colors"
                                  title="Terima"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleValidation(item, "tolak")}
                                  className="p-2 border-2 border-black bg-red-50 hover:bg-red-600 hover:text-white transition-colors"
                                  title="Tolak"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Detail Modal */}
        <AnimatePresence>
          {selectedPengajuan && !showValidationModal && (
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedPengajuan(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white border-2 border-black max-w-2xl w-full max-h-[80vh] overflow-y-auto"
              >
                <div className="border-b-2 border-black p-4 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-black">Detail Pengajuan</h3>
                  <button onClick={() => setSelectedPengajuan(null)} className="text-black hover:bg-gray-100 p-2">
                    ✕
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase">Judul Kegiatan</label>
                    <p className="text-black font-semibold mt-1">{selectedPengajuan.judul_kegiatan}</p>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase">Deskripsi</label>
                    <p className="text-gray-900 mt-1">{selectedPengajuan.deskripsi}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-600 uppercase">OPD</label>
                      <p className="text-gray-900 mt-1">{selectedPengajuan.opd?.nama_opd || "-"}</p>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-600 uppercase">Jenis Pelayanan</label>
                      <p className="text-gray-900 mt-1">{selectedPengajuan.jenis_pelayanan?.nama_standar || "-"}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-600 uppercase">Tanggal Mulai</label>
                      <p className="text-gray-900 mt-1">{formatDate(selectedPengajuan.tanggal_mulai)}</p>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-600 uppercase">Tanggal Selesai</label>
                      <p className="text-gray-900 mt-1">{formatDate(selectedPengajuan.tanggal_selesai)}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-600 uppercase">Nama Pemohon</label>
                      <p className="text-gray-900 mt-1">{selectedPengajuan.nama_pemohon}</p>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-600 uppercase">Instansi</label>
                      <p className="text-gray-900 mt-1">{selectedPengajuan.instansi_pemohon}</p>
                    </div>
                  </div>
                  {selectedPengajuan.nip_pemohon && (
                    <div>
                      <label className="text-xs font-semibold text-gray-600 uppercase">NIP Pemohon</label>
                      <p className="text-gray-900 mt-1">{selectedPengajuan.nip_pemohon}</p>
                    </div>
                  )}
                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase">Status</label>
                    <div className="mt-1">{getStatusBadge(selectedPengajuan.status)}</div>
                  </div>
                </div>
                <div className="border-t-2 border-black p-4 flex justify-end gap-2">
                  {selectedPengajuan.status === "pending" && (
                    <>
                      <Button
                        onClick={() => {
                          handleValidation(selectedPengajuan, "terima");
                          setSelectedPengajuan(null);
                        }}
                        className="bg-green-600 text-white hover:bg-green-700 px-6"
                      >
                        Terima
                      </Button>
                      <Button
                        onClick={() => {
                          handleValidation(selectedPengajuan, "tolak");
                          setSelectedPengajuan(null);
                        }}
                        className="bg-red-600 text-white hover:bg-red-700 px-6"
                      >
                        Tolak
                      </Button>
                    </>
                  )}
                  <Button onClick={() => setSelectedPengajuan(null)} className="bg-black text-white hover:bg-gray-800 px-6">
                    Tutup
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Validation Modal */}
        <AnimatePresence>
          {showValidationModal && (
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => !isValidating && setShowValidationModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white border-2 border-black max-w-md w-full"
              >
                <div className="border-b-2 border-black p-4">
                  <h3 className="text-xl font-bold text-black">
                    {validationType === "terima" ? "Terima Pengajuan" : "Tolak Pengajuan"}
                  </h3>
                </div>
                <div className="p-6">
                  <p className="text-gray-900 mb-4">
                    Apakah Anda yakin ingin{" "}
                    <span className="font-bold">
                      {validationType === "terima" ? "menerima" : "menolak"}
                    </span>{" "}
                    pengajuan ini?
                  </p>
                  {validationType === "tolak" && (
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-black">
                        Alasan Penolakan <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        value={alasanPenolakan}
                        onChange={(e) => setAlasanPenolakan(e.target.value)}
                        rows={4}
                        className="w-full border-2 border-black focus:ring-0 focus:ring-offset-0 p-3 resize-none"
                        placeholder="Masukkan alasan penolakan..."
                      />
                    </div>
                  )}
                </div>
                <div className="border-t-2 border-black p-4 flex justify-end gap-2">
                  <Button
                    onClick={() => setShowValidationModal(false)}
                    disabled={isValidating}
                    className="bg-gray-200 text-black hover:bg-gray-300 px-6"
                  >
                    Batal
                  </Button>
                  <Button
                    onClick={confirmValidation}
                    disabled={isValidating}
                    className={`px-6 text-white ${
                      validationType === "terima"
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-red-600 hover:bg-red-700"
                    } ${isValidating ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    {isValidating ? "Memproses..." : "Konfirmasi"}
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}