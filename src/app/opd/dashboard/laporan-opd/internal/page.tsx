"use client";

import { useEffect, useState } from "react";
import { Table, Columns } from "@/components/table/table";
import { CheckCircle, Clock, FileText, House, XCircle, ChevronDown } from "lucide-react";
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
import Cookies from "js-cookie";
import { AlertNotification } from "@/app/ui/Alert";
import { Button } from "@/app/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/ui/dropdown-menu";

interface UserCookie {
  id: number;
  id_opd: number;
  IdOpd?: number;
  nama: string;
  role: string;
}

type FilterStatus = "all" | "Menunggu Validasi" | "Ditolak" | "Disetujui";

interface FilterOption {
  key: FilterStatus;
  label: string;
  count: number;
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function ValidasiInternalPage() {
  const [userOPDInfo, setUserOPDInfo] = useState<UserCookie | null>(null);
  const [pengajuanData, setPengajuanData] = useState<FormPengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const router = useRouter();

  // --- 1. USE EFFECT: CEK COOKIE SAAT MOUNT ---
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

  // --- 2. FETCH DATA (DEPENDENCY: userOPDInfo) ---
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
        const response = await fetch(
          `${apiUrl}/pengajuan/opd/${idOpd}`,
          { credentials: "include" }
        );

        if (!response.ok) throw new Error("Gagal mengambil data pengajuan");

        const result = await response.json();
        const rawData: FormPengajuan[] = result.data || [];

        // Sorting: Terbaru paling atas
        const sortedData = rawData.sort((a, b) =>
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

  // --- 3. FUNGSI UNTUK MENDAPATKAN STATUS YANG DITAMPILKAN ---
  const getDisplayStatus = (item: FormPengajuan): string => {
    if (item.status_validasi === "Baru") {
      return "Menunggu Validasi";
    }
    return item.status_validasi || "Menunggu Validasi";
  };

  // --- 4. FUNGSI UNTUK MENDAPATKAN STATUS FILTER ITEM ---
  const getItemFilterStatus = (item: FormPengajuan): FilterStatus => {
    const displayStatus = getDisplayStatus(item);

    if (displayStatus === "Menunggu Validasi") {
      return "Menunggu Validasi";
    } else if (displayStatus === "Ditolak") {
      return "Ditolak";
    } else if (displayStatus === "Disetujui") {
      return "Disetujui";
    }
    return "Menunggu Validasi"; // fallback
  };

  // --- 5. FILTER DATA ---
  const filteredData = pengajuanData.filter((item) => {
    // Filter Kategori "INTERNAL" (tetap dipertahankan)
    const isInternal = item.kategori_lingkup === "INTERNAL";

    // Filter Search
    const matchesSearch =
      item.judul_pengajuan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nama_pemohon.toLowerCase().includes(searchQuery.toLowerCase());

    // Filter Status
    let matchesStatus = true;
    if (activeFilter !== "all") {
      const itemStatus = getItemFilterStatus(item);
      matchesStatus = itemStatus === activeFilter;
    }

    // Khusus untuk filter "Menunggu Validasi", tambahkan kondisi khusus
    if (activeFilter === "Menunggu Validasi") {
      const isNew = item.id_validator_opd === null || item.id_validator_opd === 0;
      return isInternal && matchesSearch && isNew;
    }

    return isInternal && matchesSearch && matchesStatus;
  });

  // --- 6. HITUNG JUMLAH UNTUK SETIAP FILTER ---
  const filterOptions: FilterOption[] = [
    {
      key: "all",
      label: "Semua Status",
      count: pengajuanData.filter(item => item.kategori_lingkup === "INTERNAL").length
    },
    {
      key: "Menunggu Validasi",
      label: "Menunggu Validasi",
      count: pengajuanData.filter(item =>
        item.kategori_lingkup === "INTERNAL" &&
        (item.id_validator_opd === null || item.id_validator_opd === 0)
      ).length
    },
    {
      key: "Ditolak",
      label: "Ditolak",
      count: pengajuanData.filter(item =>
        item.kategori_lingkup === "INTERNAL" &&
        item.keterangan_validasi === "DITOLAK"
      ).length
    },
    {
      key: "Disetujui",
      label: "Disetujui",
      count: pengajuanData.filter(item =>
        item.kategori_lingkup === "INTERNAL" &&
        item.keterangan_validasi === "DISETUJUI"
      ).length
    }
  ];

  // --- 7. FUNGSI UNTUK LABEL DAN WARNA FILTER ---
  const getFilterLabel = (filterKey: FilterStatus): string => {
    switch (filterKey) {
      case "Menunggu Validasi":
        return "Menunggu Validasi";
      case "Ditolak":
        return "Ditolak";
      case "Disetujui":
        return "Disetujui";
      default:
        return "Semua Status";
    }
  };

  const getStatusColor = (filterKey: FilterStatus): string => {
    switch (filterKey) {
      case "Menunggu Validasi":
        return "text-yellow-600";
      case "Ditolak":
        return "text-red-600";
      case "Disetujui":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  // --- 8. PAGINATION ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeFilter]);

  // --- 9. KOLOM TABEL ---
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
    { fieldId: "nama_pemohon", label: "Pemohon" },
    {
      fieldId: "status_validasi",
      label: "Status Validasi",
      render: (item) => {
        const status = item.status_validasi || "Menunggu Validasi";
        let color, icon;
        if (status === "Disetujui") {
          color = "bg-green-300 text-green-800";
          icon = <CheckCircle className="w-4 h-4 mr-1.5" />;
        } else if (status === "Ditolak") {
          color = "bg-red-300 text-red-800";
          icon = <XCircle className="w-4 h-4 mr-1.5" />;
        } else {
          color = "bg-yellow-300 text-yellow-800";
          icon = <Clock className="w-4 h-4 mr-1.5" />;
        }
        return (
          <span
            className={`inline-flex items-center px-4 py-2 rounded-md text-sm font-semibold ${color} gap-2 min-w-[120px] justify-center`}
          >
            {icon}
            {status}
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
          <Button
            onClick={() =>
              router.push(`/opd/dashboard/laporan-opd/internal/detail/${item.id_form_pengajuan}`)
            }
            className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border transition-all shadow-sm flex items-center gap-1"
          >
            <FileText className="w-4 h-4" />
            Detail
          </Button>
        </div>
      ),
    },
  ];

  // --- 10. RENDER UI ---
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
              <BreadcrumbLink href="/opd/dashboard/laporan-opd" className="text-lg text-gray-700 hover:text-black">
                laporan
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">Internal</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Laporan Pengajuan Internal
        </h1>
        <p className="text-gray-600">
          Daftar permohonan layanan yang masuk dari internal instansi Anda.
        </p>
      </div>

      <Card className="border-gray-200 shadow-sm bg-white">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-4 w-full">
              <div className="w-full sm:w-72">
                <Search
                  placeholder="Cari judul atau pemohon..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="flex items-center gap-2 px-6 py-2 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-100 hover:text-gray-800 transition-all min-w-[180px] justify-between"
                    >
                      <span className={`font-medium ${getStatusColor(activeFilter)}`}>
                        {getFilterLabel(activeFilter)}
                      </span>
                      <ChevronDown className="w-4 h-4 text-gray-500" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64" align="end">
                    {filterOptions.map((filter) => (
                      <DropdownMenuItem
                        key={filter.key}
                        onClick={() => setActiveFilter(filter.key)}
                        className={`flex items-center justify-between py-3 px-4 cursor-pointer transition-colors ${activeFilter === filter.key
                          ? "bg-gray-100 border-l-4 border-l-gray-400"
                          : "hover:bg-gray-50"
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${filter.key === "Menunggu Validasi" ? "bg-yellow-500" :
                            filter.key === "Ditolak" ? "bg-red-500" :
                              filter.key === "Disetujui" ? "bg-green-500" :
                                "bg-gray-500"
                            }`} />
                          <span className={`font-medium ${getStatusColor(filter.key)}`}>
                            {filter.label}
                          </span>
                        </div>
                        <span className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded-full font-medium">
                          {filter.count}
                        </span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="text-sm text-gray-500">
              Menampilkan <span className="font-bold text-gray-900">{filteredData.length}</span> dari <span className="font-bold text-gray-900">{filterOptions[0].count}</span> pengajuan internal
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <Table
            data={currentItems}
            columns={columns}
            isLoading={isLoading}
            emptyMessage={
              searchQuery || activeFilter !== "all"
                ? `Tidak ditemukan pengajuan dengan kriteria yang dipilih`
                : "Tidak ada pengajuan internal saat ini."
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