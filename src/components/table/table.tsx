"use client";

import React from "react";
import { isEmpty } from "lodash";

export interface Columns<T> {
  fieldId: string;
  label: string;
  render?: (
    data: T,
    handleEdit?: (item: T) => void,
    handleDelete?: (id: number) => void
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
  onRowClick,
  handleEdit,
  handleDelete,
}: TableProps<T>): React.ReactElement {
  return (
    <div className="flex flex-col w-full">
      <div className="overflow-x-auto">
        <div className="min-w-full align-middle">
          <div className="bg-white border rounded-md shadow-md">
            <table className="min-w-full table-auto border-collapse">
              {/* ===================== HEADER ===================== */}
              <thead className="bg-teal-600">
                <tr>
                  {columns.map((column, index) => (
                    <th
                      key={index}
                      className={`px-4 py-3 text-left text-xs font-semibold text-white uppercase border border-green-200 ${
                        column.fieldId === "id"
                          ? "w-[120px]"
                          : column.fieldId === "action"
                          ? "w-[200px]"
                          : "max-w-[240px]"
                      }`}
                    >
                      {column.renderHeader
                        ? column.renderHeader()
                        : column.label}
                    </th>
                  ))}
                </tr>
              </thead>

              {/* ===================== BODY ===================== */}
              <tbody className="bg-white  ">
                {/* LOADING STATE */}
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, rowIndex) => (
                    <tr key={rowIndex} className="animate-pulse">
                      {columns.map((_, colIndex) => (
                        <td
                          key={colIndex}
                          className="px-4 py-3 border border-green-200 text-gray-600"
                        >
                          <div className="h-4 bg-gray-200 rounded"></div>
                        </td>
                      ))}
                    </tr>
                  ))
                ) : isEmpty(data) ? (
                  // EMPTY STATE
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="px-4 py-6 text-center text-sm text-gray-500 border"
                    >
                      No data available
                    </td>
                  </tr>
                ) : (
                  // DATA ROWS
                  data.map((item, rowIndex) => (
                    <tr
                      key={rowIndex}
                      className="hover:bg-blue-50 transition-colors duration-200 cursor-pointer"
                      onClick={() => onRowClick && onRowClick(item)}
                    >
                      {columns.map((column, colIndex) => (
                        <td
                          key={colIndex}
                          className={`px-4 py-3 text-sm text-gray-700 border border-green-200 align-top ${
                            column.fieldId === "id"
                              ? "w-[120px]"
                              : column.fieldId === "action"
                              ? "w-[200px]"
                              : "max-w-[240px]"
                          }`}
                        >
                          <div className="line-clamp-2 break-words">
                            {column.render
                              ? column.render(item, handleEdit, handleDelete)
                              : (item as any)[column.fieldId]}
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
    </div>
  );
}
