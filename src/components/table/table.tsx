"use client";

import React from "react";
import { isEmpty } from "lodash";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
} from "@/app/ui/pagination";
import { cn } from "@/lib/utils";

export interface Columns<T extends object> {
  fieldId: keyof T | string;
  label: string;
  render?: (
    data: T,
    handleEdit?: (item: T) => void,
    handleDelete?: (id: number) => void,
    rowIndex?: number
  ) => React.ReactNode;
  renderHeader?: () => React.ReactNode;
  className?: string; // Tambahkan ini
  cellClassName?: string; // Dan ini untuk cell
}

interface TableProps<T extends object> {
  data: T[];
  totalDataCount?: number;
  columns: Columns<T>[];
  emptyMessage?: string;
  isLoading?: boolean;
  onRowClick?: (item: T) => void;
  handleEdit?: (item: T) => void;
  handleDelete?: (id: number) => void;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  itemsPerPage?: number;
}

export function Table<T extends object>({
  data,
  totalDataCount,
  columns,
  emptyMessage,
  isLoading = false,
  onRowClick,
  handleEdit,
  handleDelete,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  itemsPerPage = 5,
}: TableProps<T>): React.ReactElement {

  const getPropertyValue = (
    item: T,
    fieldId: keyof T | string
  ): React.ReactNode => {
    if (typeof fieldId === "string" && fieldId in item) {
      const key = fieldId as keyof T;
      return item[key] as React.ReactNode;
    }
    if (typeof fieldId === "string") {
      const record = item as Record<string, unknown>;
      return record[fieldId] as React.ReactNode;
    }
    return item[fieldId] as React.ReactNode;
  };

  const maxVisiblePages = 5;
  const currentGroup = Math.floor((currentPage - 1) / maxVisiblePages);
  const startPage = currentGroup * maxVisiblePages + 1;
  const endPage = Math.min(startPage + maxVisiblePages - 1, totalPages);
  
  const visiblePages = Array.from(
    { length: endPage - startPage + 1 },
    (_, i) => startPage + i
  );

  return (
    <div className="flex flex-col w-full relative h-full"> 
      <div className="overflow-x-auto flex-1">
        <div className="min-w-full align-middle">
          <div className="bg-white border-b border-gray-200">
            <table className="min-w-full text-sm text-gray-700 border-collapse">
              <thead className="bg-gradient-to-l from-[#E2F3F4] to-[#6DC7D1] sticky top-0 z-10"> 
                <tr>
                  {columns.map((column, index) => (
                    <th
                      key={index}
                      className={cn(
                        "px-4 py-3 text-left font-medium text-sky-950 uppercase tracking-wide border-r border-sky-800/30",
                        index === columns.length - 1 && "border-r-0",
                        column.className
                      )}
                    >
                      {column.renderHeader
                        ? column.renderHeader()
                        : column.label}
                    </th>
                  ))}
                </tr>
              </thead>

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
                      className="text-center py-10 font-medium text-gray-500"
                    >
                      {emptyMessage || "Tidak ada data untuk ditampilkan."}
                    </td>
                  </tr>
                ) : (
                  data.map((item, rowIndex) => (
                    <tr
                      key={rowIndex}
                      className="hover:bg-cyan-50/60 transition-colors duration-200 group"
                      onClick={() => onRowClick && onRowClick(item)}
                    >
                      {columns.map((column, colIndex) => (
                        <td
                          key={colIndex}
                          className={cn(
                            "px-4 py-3 font-medium",
                            onRowClick && "cursor-pointer",
                            column.cellClassName
                          )}
                        >
                          <div className={cn(
                            "break-words",
                            column.label === "aksi"
                              ? "flex gap-2 items-center justify-center"
                              : ""
                          )}>
                            {column.render
                              ? column.render(
                                item,
                                handleEdit,
                                handleDelete,
                                rowIndex
                              )
                              : getPropertyValue(item, column.fieldId)}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* PAGINATION FOOTER */}
      {!isLoading && !isEmpty(data) && (
        <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-100 sticky bottom-0 z-10">
          
          <div className="text-sm text-gray-700 font-medium">
            Menampilkan {(currentPage - 1) * itemsPerPage + 1} -{" "}
            {Math.min(
              currentPage * itemsPerPage,
              totalDataCount || data.length
            )}{" "}
            dari {Math.min(currentPage * itemsPerPage, totalDataCount || data.length)} data
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-6">
              <Pagination className="w-auto">
                <PaginationContent className="flex items-center gap-4">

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

                  <div className="flex items-center gap-2">
                    {visiblePages.map((page) => (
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
                    ))}
                  </div>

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