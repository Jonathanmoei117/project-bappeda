"use client";

import React from "react";
import { isEmpty } from "lodash";
import { motion, AnimatePresence } from "framer-motion";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
} from "@/app/ui/pagination";
import { cn } from "@/lib/utils";

// [FIX] Gunakan Generics T secara eksplisit (Versi Abang)
export interface Columns<T> {
  fieldId: keyof T | string;
  label: string;
  render?: (
    data: T,
    handleEdit?: (item: T) => void,
    handleDelete?: (id: number) => void,
    rowIndex?: number
  ) => React.ReactNode;
  renderHeader?: () => React.ReactNode;
  className?: string;
  cellClassName?: string;
}

interface TableProps<T extends object> {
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

export function Table<T extends object>({
  data,
  columns,
  emptyMessage,
  isLoading = false,
  onRowClick,
  handleEdit,
  handleDelete,
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  onPageChange,
  itemsPerPage = 5,
}: TableProps<T>): React.ReactElement {
  
  // Helper untuk mengambil value dari object secara aman (Versi Abang)
  const getCellValue = (item: T, fieldId: string | keyof T): React.ReactNode => {
    if (typeof fieldId === "string" && fieldId in (item as object)) {
       const val = (item as Record<string, unknown>)[fieldId];
       if (typeof val === 'string' || typeof val === 'number') return val;
       return null;
    }
    return null;
  };

  return (
    <div className="flex flex-col w-full relative">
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
                      {column.renderHeader
                        ? column.renderHeader()
                        : column.label}
                    </th>
                  ))}
                </tr>
              </motion.thead>

              <tbody className="bg-white divide-y divide-gray-100">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="py-20 text-center"
                    >
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin blur-[0.5px]"></div>
                        <p className="text-gray-500 font-medium">Memuat data...</p>
                      </div>
                    </td>
                  </tr>
                ) : isEmpty(data) ? (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="text-center py-8 font-medium text-gray-500"
                    >
                      {emptyMessage || "Tidak ada data untuk ditampilkan."}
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

      {/* PAGINATION (Versi Jojo - Lebih Rapi) */}
      {!isLoading && !isEmpty(data) && (
        <div className="flex items-center justify-between px-6 py-4 bg-white border-t border-gray-200 rounded-b-xl">
          {/* Info Pagination */}
          <div className="text-sm text-gray-700 font-medium">
            Menampilkan {(currentPage - 1) * itemsPerPage + 1} -{" "}
            {Math.min(
              currentPage * itemsPerPage,
              (totalItems || data.length * totalPages) // Fallback total items logic
            )}{" "}
            data
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center gap-6">
              <Pagination className="w-auto">
                <PaginationContent className="flex items-center gap-4">

                  {/* Previous Button */}
                  <PaginationItem>
                    <PaginationPrevious
                      className={cn(
                        "cursor-pointer h-9 px-3 flex items-center justify-center text-sm font-medium transition-colors",
                        currentPage === 1
                          ? "opacity-50 cursor-not-allowed text-gray-400"
                          : "text-gray-700 hover:text-blue-600"
                      )}
                      onClick={() =>
                        onPageChange &&
                        currentPage > 1 &&
                        onPageChange(currentPage - 1)
                      }
                    />
                  </PaginationItem>

                  {/* Page Numbers */}
                  <div className="flex items-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => {
                         // Logic ellipsis sederhana (Tampilkan semua kalau sedikit, atau logic 1 ... current ... last)
                         if (totalPages <= 7 || page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                            return (
                                <PaginationItem key={page}>
                                  <PaginationLink
                                    isActive={currentPage === page}
                                    onClick={() => onPageChange && onPageChange(page)}
                                    className={cn(
                                      "cursor-pointer font-medium h-9 w-9 flex items-center justify-center text-sm border border-gray-300 rounded-md transition-colors",
                                      currentPage === page
                                        ? "bg-blue-500 text-white border-blue-500"
                                        : "text-gray-700 hover:bg-gray-100 hover:border-gray-400"
                                    )}
                                  >
                                    {page}
                                  </PaginationLink>
                                </PaginationItem>
                            )
                         }
                         if ((page === currentPage - 2 && currentPage > 3) || (page === currentPage + 2 && currentPage < totalPages - 2)) {
                             return <PaginationItem key={page}><span className="px-2">...</span></PaginationItem>
                         }
                         return null;
                      }
                    )}
                  </div>

                  {/* Next Button */}
                  <PaginationItem>
                    <PaginationNext
                      className={cn(
                        "cursor-pointer h-9 px-3 flex items-center justify-center text-sm font-medium transition-colors",
                        currentPage === totalPages
                          ? "opacity-50 cursor-not-allowed text-gray-400"
                          : "text-gray-700 hover:text-blue-600"
                      )}
                      onClick={() =>
                        onPageChange &&
                        currentPage < totalPages &&
                        onPageChange(currentPage + 1)
                      }
                    />
                  </PaginationItem>

                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>
      )}
    </div>
  );
}