"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Table, Columns } from "@/components/table/table";
import { JenisPelayanan } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";
import {
  Card,
  CardHeader,
  CardContent,
} from "@/app/ui/card";
import { FileText, CheckCircle, XCircle, Clock, House, ChevronDown } from "lucide-react";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";
import Search from "@/components/search/search";
import { Button } from "@/app/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/ui/dropdown-menu";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

type FilterStatus = "all" | "Menunggu Validasi" | "Ditolak" | "Disetujui";

// Interface tambahan untuk menghandle properti created_at yang mungkin string/Date
interface ExtendedJenisPelayanan extends JenisPelayanan {
  created_at: string; // Pastikan ini string date ISO
}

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

export default function LaporanPage() {
  const [layananData, setLayananData] = useState<ExtendedJenisPelayanan[]>([]);
  const [filteredData, setFilteredData] = useState<ExtendedJenisPelayanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  
  const { isTableVisible, selectedOpd, selectedYear } = useLayananStore();
  const router = useRouter();
  const pathname = usePathname();
  const idOpd = selectedOpd?.id_opd ?? null;
  const year = selectedYear ?? null;
 
  useEffect(() => {
    if (activeFilter !== "all") {
      setIsFiltering(true);
    }

    let result = layananData;

    if (searchQuery) {
      result = result.filter(item =>
        item.nama_standar.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.persyaratan.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (activeFilter !== "all") {
      result = result.filter(item =>
        item.status_validasi === activeFilter
      );
      
      setTimeout(() => {
        setFilteredData(result);
        setIsFiltering(false);
      }, 300);
    } else {
      setFilteredData(result);
    }
    
  }, [layananData, searchQuery, activeFilter]);

  useEffect(() => {
    async function fetchLayananData() {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 600));

      if (!isTableVisible || !idOpd || !year) {
        setLayananData([]);
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${apiUrl}/standar-pelayanan/opd/${idOpd}`,
          { credentials: "include" }
        );
        if (!response.ok) throw new Error("Gagal mengambil data");

        const result = await response.json();

        // [FIX] Ganti 'any' dengan tipe yang spesifik
        const filteredByYear = (result.data || [])
          .filter((item: ExtendedJenisPelayanan) => {
            const itemYear = new Date(item.created_at).getFullYear();
            return itemYear === year;
          })
          .sort((a: ExtendedJenisPelayanan, b: ExtendedJenisPelayanan) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );

        setLayananData(filteredByYear);
      } catch (error) {
        console.error(error);
        setLayananData([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchLayananData();
  }, [isTableVisible, idOpd, year, pathname]);


  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  // Handler untuk ganti page
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Reset ke page 1 ketika search atau filter berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeFilter]);

  const columns: Columns<ExtendedJenisPelayanan>[] = [
    {
      fieldId: "no",
      label: "No",
      render: (_, __, ___, rowIndex) => (
        <span className="font-medium text-lg text-gray-700">
          {(rowIndex ?? 0) + 1}
        </span>
      ),
    },
    { fieldId: "nama_standar", label: "Nama Standar" },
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
      render: (item) => (
        <div className="flex items-center justify-center">
          <Button
            onClick={() =>
              router.push(
                `/pemda/dashboard/laporan/detail/${item.id_jenis_pelayanan}`
              )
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

  const filterOptions = [
    { key: "all" as FilterStatus, label: "Semua Status", count: layananData.length },
    { key: "Menunggu Validasi" as FilterStatus, label: "Menunggu Validasi", count: layananData.filter(item => item.status_validasi === "Menunggu Validasi").length },
    { key: "Ditolak" as FilterStatus, label: "Ditolak", count: layananData.filter(item => item.status_validasi === "Ditolak").length },
    { key: "Disetujui" as FilterStatus, label: "Disetujui", count: layananData.filter(item => item.status_validasi === "Disetujui").length },
  ];

  return (
    <div className="p-2">
      {/* BREADCRUMB */}
      <div className="mb-6 -mt-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/pemda/dashboard"
                className="flex items-center gap-2 text-gray-700 hover:text-black transition-colors duration-200"
              >
                <House className="w-6 h-6 text-gray-500 hover:text-black transition-colors duration-200" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Laporan</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* HEADER DI ATAS CARD */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Laporan Standar Pelayanan
        </h1>
        <p className="text-gray-600">
          Berikut adalah daftar semua standar pelayanan berdasarkan OPD dan Tahun yang dipilih.
        </p>
      </div>

      {/* CONTENT */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              {/* SEARCH DI SISI KIRI */}
              <div className="flex-1 max-w-md">
                <Search
                  placeholder="Cari laporan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* SPACER DI TENGAH */}
              <div className="flex-1" />

              {/* DROPDOWN FILTER DI SISI KANAN */}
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
          </CardHeader>

          <CardContent>
             <Table<ExtendedJenisPelayanan>
              data={currentItems} // Gunakan currentItems untuk pagination
              columns={columns}
              isLoading={isLoading || isFiltering}
              emptyMessage={
                searchQuery || activeFilter !== "all"
                  ? `Tidak ditemukan laporan dengan filter yang dipilih`
                  : isTableVisible
                    ? "Tidak ada data laporan untuk OPD dan tahun ini."
                    : "Pilih OPD dan Tahun, lalu aktifkan tabel untuk melihat laporan."
              }
              // Tambahkan props pagination - SAMA SEPERTI DI OPD PAGE
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              itemsPerPage={itemsPerPage}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}