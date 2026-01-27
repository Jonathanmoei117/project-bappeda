"use client";

import { useEffect, useState } from "react";
import { Table, Columns } from "@/components/table/table"; 
import { FileText, House, CheckCircle, Clock, XCircle } from "lucide-react";
import {
  Card,
  CardHeader,
  CardContent,
} from "@/app/ui/card";
import { useRouter } from "next/navigation";
import { 
  Breadcrumb, 
  BreadcrumbItem, 
  BreadcrumbLink, 
  BreadcrumbList, 
  BreadcrumbPage, 
  BreadcrumbSeparator 
} from "@/app/ui/breadcrumb";
import Search from "@/components/search/search";
import { FormPengajuan } from "@/types/layanan";
import { AlertNotification } from "@/app/ui/Alert";
import Cookies from "js-cookie";

interface UserCookie {
  id: number;
  id_opd: number;
  IdOpd?: number; 
  nama: string;
  role: string;
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function ValidasiEksternalPage() {
  
  const [userOPDInfo, setUserOPDInfo] = useState<UserCookie | null>(null);
  const [pengajuanData, setPengajuanData] = useState<FormPengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const router = useRouter();

  useEffect(() => {
    const userData = Cookies.get("user_info");

    if (!userData) {
      AlertNotification("Sesi Habis", "Silakan login kembali.", "error", 2000);
      router.push("/auth/login");
      return;
    }

    try {
      const parsed: UserCookie = JSON.parse(userData);
      setUserOPDInfo(parsed);
    } catch (err) {
      console.error("Gagal parse cookie:", err);
      setIsLoading(false);
    }
  }, [router]);
  
  // Gunakan endpoint yang sudah berfungsi sebelumnya
useEffect(() => {
  async function fetchPengajuan() {
    if (!userOPDInfo) return;
    const idOpd = userOPDInfo.id_opd || userOPDInfo.IdOpd;

    if (!idOpd) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      // Gunakan endpoint yang sudah terbukti berfungsi
      const response = await fetch(
        `${apiUrl}/pengajuan/opd/${idOpd}`,
        { credentials: "include" }
      );

      if (!response.ok) throw new Error("Gagal mengambil data pengajuan");

      const result = await response.json();
      const rawData: FormPengajuan[] = result.data || [];

      // Filter di client-side:
      // 1. Hanya yang eksternal (kategori_lingkup === "EKSTERNAL")
      // 2. Hanya yang belum divalidasi (id_validator_opd === null atau status_validasi === "Baru")
      // 3. Hanya yang ditujukan ke OPD ini (id_opd === idOpd) - ini sudah otomatis dari endpoint
      const filteredData = rawData.filter((item) => {
        const isEksternal = item.kategori_lingkup === "EKSTERNAL";
        const belumDiv = item.id_validator_opd === null || item.status_validasi === "Baru";
        const untukOpdIni = item.id_opd === idOpd;
        
        return isEksternal && belumDiv && untukOpdIni;
      });

      // Sorting: Terbaru paling atas
      const sortedData = filteredData.sort((a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      setPengajuanData(sortedData);
    } catch (error) {
      console.error("Fetch error:", error);
      setPengajuanData([]);
    } finally {
      setIsLoading(false);
    }
  }

  fetchPengajuan();
}, [userOPDInfo]);

  // --- 1. FILTER DATA (SEARCH) ---
  const filteredData = pengajuanData.filter((item) => {
    // Filter Search saja, karena sudah difilter berdasarkan OPD di fetch
    const matchesSearch = 
      item.judul_pengajuan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nama_pemohon.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesSearch;
  });

  // --- 2. PAGINATION LOGIC ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // --- 3. DEFINISI KOLOM TABEL ---
  const columns: Columns<FormPengajuan>[] = [
    {
      fieldId: "no",
      label: "No",
      className: 'w-16 text-center',
      cellClassName: 'w-16 text-center',
      render: (_, __, ___, rowIndex) => (
        <span className="font-medium text-gray-700">
          {(rowIndex ?? 0) + 1 + (currentPage - 1) * itemsPerPage}
        </span>
      ),
    },
    { 
      fieldId: "judul_pengajuan", 
      label: "Judul Pengajuan",
      render: (item) => (
        <div className="flex flex-col">
           <span className="font-semibold text-gray-900">{item.judul_pengajuan}</span>
        </div>
      )
    },
    { fieldId: "nama_pemohon", label: "Pemohon (Eksternal)" },
    {
      fieldId: "Status-validasi",
      label: "Status",
      className: "text-center",
      render: (item) => {
        const displayStatus = item.status_validasi === "Baru" ? "Menunggu Validasi" : item.status_validasi;
        
        let color, icon;

        if (item.status_validasi === "Baru" || item.id_validator_opd === null) {
          color = "bg-yellow-100 text-yellow-700 border border-yellow-200";
          icon = <Clock className="w-4 h-4" />;
        } else if (item.status_validasi === "Ditolak") {
          color = "bg-red-100 text-red-700 border border-red-200";
          icon = <XCircle className="w-4 h-4" />;
        } else {
          color = "bg-green-100 text-green-700 border border-green-200";
          icon = <CheckCircle className="w-4 h-4" />;
        }
        
        return (
          <span
            className={`inline-flex items-center px-4 py-2 rounded-md text-sm font-semibold ${color} gap-2 min-w-[120px] justify-center`}
          >
            {icon}
            {displayStatus}
          </span>
        );
      },
    },
    {
      fieldId: "aksi",
      label: "Aksi",
      className: "text-center",
      render: (item) => (
        <div className="flex items-center justify-center">
          <button
            onClick={() =>
              router.push(`/opd/dashboard/validasi-opd/eksternal/detail/${item.id_form_pengajuan}`)
            }
            className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border transition-all shadow-sm flex items-center gap-1"
          >
            <FileText className="w-4 h-4"/>
            Detail
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 w-full">
      <div className="mb-6 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black">
                <House className="w-5 h-5" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard/validasi-opd" className="text-lg text-gray-700 hover:text-black">
                Pengajuan
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">Eksternal</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* HEADER PAGE */}
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Validasi Pengajuan Antar Instansi
        </h1>
        <p className="text-gray-600">
          Daftar permohonan layanan yang masuk dari instansi lain ke OPD Anda.
        </p>
      </div>

      {/* CARD CONTENT */}
      <Card className="border-gray-200 shadow-sm bg-white">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            {/* SEARCH */}
            <div className="w-full sm:w-72">
              <Search
                placeholder="Cari judul atau pemohon..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {/* INFO COUNT */}
            <div className="text-sm text-gray-500">
              Menampilkan <span className="font-bold text-gray-900">{filteredData.length}</span> pengajuan eksternal untuk OPD Anda
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Table
            data={currentItems}
            columns={columns}
            isLoading={isLoading}
            emptyMessage={
              searchQuery
                ? `Tidak ditemukan pengajuan dengan kata kunci "${searchQuery}"`
                : "Tidak ada pengajuan eksternal yang perlu divalidasi."
            }
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={itemsPerPage}
          />
        </CardContent>
      </Card>
    </div>
  );
}