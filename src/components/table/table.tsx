"use client";

import React from "react";
import { isEmpty } from "lodash";
import { AnimatePresence, motion } from "framer-motion";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
} from "@/app/ui/pagination";

// [FIX] Gunakan Generics T secara eksplisit
export interface Columns<T> {
  fieldId: keyof T | string; // [FIX] fieldId bisa berupa key dari T atau string custom (seperti "aksi", "no")
  label: string;
  render?: (
    data: T,
    handleEdit?: (item: T) => void,
    handleDelete?: (id: number) => void,
    rowIndex?: number
  ) => React.ReactNode;
  renderHeader?: () => React.ReactNode;
}

interface TableProps<T> {
  data: T[];
  columns: Columns<T>[];
  emptyMessage?: string;
  isLoading?: boolean;
  onRowClick?: (item: T) => void;
  handleEdit?: (item: T) => void;
  handleDelete?: (id: number) => void;
  currentPage?: number;
  totalPages?: number;
  totalItems?: number; 
  onPageChange?: (page: number) => void;
  itemsPerPage?: number;
}

export function Table<T>({
  data,
  columns,
  isLoading = false,
  emptyMessage,
  onRowClick,
  handleEdit,
  handleDelete,
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  onPageChange,
  itemsPerPage = 5,
}: TableProps<T>): React.ReactElement {
  
  const startIndex = (currentPage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(startIndex + data.length - 1, totalItems || data.length * totalPages);

  // Helper untuk mengambil value dari object secara aman tanpa 'any'
  const getCellValue = (item: T, fieldId: string | keyof T): React.ReactNode => {
    // Jika fieldId adalah key valid dari T, kembalikan nilainya
    if (typeof fieldId === "string" && fieldId in (item as object)) {
       const val = (item as Record<string, unknown>)[fieldId];
       if (typeof val === 'string' || typeof val === 'number') return val;
       return null; // Jika objek/array, sebaiknya pakai render function
    }
    return null; // Untuk kolom custom seperti "aksi" yang tidak ada di data
  };

  return (
    <motion.div
      key={`table-${currentPage}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col w-full relative"
    >
      <div className="overflow-x-auto">
        <div className="min-w-full align-middle">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <motion.table
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="min-w-full text-xs text-gray-700 border-collapse"
            >
              <motion.thead
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="bg-gradient-to-l from-[#E2F3F4] to-[#6DC7D1]"
              >
                <tr>
                  {columns.map((column, index) => (
                    <th
                      key={index}
                      className={`px-5 py-3 text-center text-xs font-semibold text-black uppercase tracking-wide border-r border-sky-800/30
                      ${index === columns.length - 1 ? "border-none" : ""}
                      ${column.fieldId === "id" ? "w-[80px]" : column.fieldId === "aksi"
                          ? "w-[220px]" : "max-w-[240px]"}
                      `}
                    >
                      {column.renderHeader ? column.renderHeader() : column.label}
                    </th>
                  ))}
                </tr>
              </motion.thead>

              <tbody className="bg-white divide-y divide-gray-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={columns.length} className="py-16 text-center border-t border-gray-200">
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center space-y-3"
                      >
                        <motion.div
                          className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, ease: "linear", duration: 1 }}
                        />
                        <p className="text-sm font-medium text-cyan-600">Memuat data...</p>
                      </motion.div>
                    </td>
                  </tr>
                ) : isEmpty(data) ? (
                  <tr>
                    <td colSpan={columns.length} className="px-4 py-6 text-center text-sm text-gray-500 border-t border-gray-200">
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        {emptyMessage || "Tidak ada data untuk ditampilkan."}
                      </motion.p>
                    </td>
                  </tr>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {data.map((item, rowIndex) => (
                      <motion.tr
                        key={`row-${rowIndex}-page-${currentPage}`}
                        layout
                        initial={{ opacity: 0, y: 40, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        transition={{ duration: 0.5, delay: rowIndex * 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
                        className="hover:bg-cyan-50 transition-colors duration-200 cursor-pointer"
                        onClick={() => onRowClick && onRowClick(item)}
                      >
                        {columns.map((column, colIndex) => (
                          <motion.td
                            key={colIndex}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.4, delay: (rowIndex * 0.08) + (colIndex * 0.03) }}
                            className="px-5 py-3 text-base align-top border-l border-gray-200 first:border-l-0"
                          >
                            <div className="line-clamp-2 break-words">
                              {column.render
                                ? column.render(item, handleEdit, handleDelete, rowIndex)
                                // [FIX] Panggil helper function getCellValue untuk menghindari 'as any'
                                : getCellValue(item, column.fieldId)
                              } 
                            </div>
                          </motion.td>
                        ))}
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                )}
              </tbody>
            </motion.table>
          </div>
        </div>
      </div>

      {!isLoading && !isEmpty(data) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="flex items-center justify-between px-4 py-3 border-t border-gray-200 bg-white"
        >
          <div className="text-sm text-gray-700">
             {totalItems > 0 
                ? `Menampilkan ${startIndex} - ${endIndex} dari ${totalItems} data`
                : `Halaman ${currentPage} dari ${totalPages}`
             }
          </div>

          {totalPages && totalPages > 1 && (
            <div className="ml-auto">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => onPageChange && currentPage && currentPage > 1 && onPageChange(currentPage - 1)}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                     if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                        return (
                            <PaginationItem key={page}>
                            <PaginationLink
                                isActive={currentPage === page}
                                onClick={() => onPageChange && onPageChange(page)}
                                className="cursor-pointer"
                            >
                                {page}
                            </PaginationLink>
                            </PaginationItem>
                        );
                     }
                     if ((page === currentPage - 2 && currentPage > 3) || (page === currentPage + 2 && currentPage < totalPages - 2)) {
                         return <PaginationItem key={page}><span className="px-2">...</span></PaginationItem>
                     }
                     return null;
                  })}

                  <PaginationItem>
                    <PaginationNext
                      onClick={() => onPageChange && currentPage && currentPage < totalPages && onPageChange(currentPage + 1)}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}