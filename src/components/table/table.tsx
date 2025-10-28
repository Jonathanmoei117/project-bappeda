"use client";

import React from "react";
import { isEmpty } from "lodash";
import { motion } from "framer-motion";

// ==== Interface untuk struktur kolom ====
export interface Columns<T> {
  fieldId: string;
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
}

export function Table<T>({
  data,
  columns,
  isLoading = false,
  emptyMessage,
  onRowClick,
  handleEdit,
  handleDelete,
}: TableProps<T>): React.ReactElement {
  return (
    <div className="flex flex-col w-full relative">
      <div className="overflow-x-auto">
        <div className="min-w-full align-middle">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <table className="min-w-full text-sm text-gray-700 border-collapse">

              {/* === HEADER === */}
              <thead className="bg-gradient-to-r from-cyan-700 via-cyan-600 to-cyan-500">
                <tr>
                  {columns.map((column, index) => (
                    <th
                      key={index}
                      className={`px-5 py-3 text-left text-xs font-semibold text-white uppercase tracking-wide border-r border-cyan-400/30
                      ${index === columns.length - 1 ? "border-none" : ""}
                      ${column.fieldId === "id" ? "w-[80px]": column.fieldId === "aksi"
                        ? "w-[220px]": "max-w-[240px]"}
                      `}
                    >
                      {column.renderHeader ? column.renderHeader() : column.label}
                    </th>
                  ))}
                </tr>
              </thead>

              {/* === BODY === */}
              <tbody className="bg-white divide-y divide-gray-100">
                {/* === STATE: LOADING === */}
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="py-16 text-center border-t border-gray-200"
                    >
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <motion.div
                          className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{
                            repeat: Infinity,
                            ease: "linear",
                            duration: 1,
                          }}
                        />
                        <p className="text-sm font-medium text-cyan-600">
                          Memuat data...
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : isEmpty(data) ? (
                  // === STATE: TIDAK ADA DATA ===
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="px-4 py-6 text-center text-sm text-gray-500 border-t border-gray-200"
                    >
                      {emptyMessage || "Tidak ada data untuk ditampilkan."}
                    </td>
                  </tr>
                ) : (
                  // === STATE: ADA DATA ===
                  data.map((item, rowIndex) => (
                    <motion.tr
                      key={rowIndex}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: rowIndex * 0.04 }}
                      className="hover:bg-cyan-50 transition-colors duration-200 cursor-pointer"
                      onClick={() => onRowClick && onRowClick(item)}
                    >
                      {columns.map((column, colIndex) => (
                        <td
                          key={colIndex}
                          className="px-5 py-3 text-sm align-top border-l border-gray-200 first:border-l-0"
                        >
                          <div className="line-clamp-2 break-words">
                            {column.render
                              ? column.render(
                                item,
                                handleEdit,
                                handleDelete,
                                rowIndex
                              )
                              : (item as any)[column.fieldId]}
                          </div>
                        </td>
                      ))}
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
