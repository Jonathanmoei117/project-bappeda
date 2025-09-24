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
          <div className="bg-white border rounded-lg shadow-lg">
            <table className="min-w-full table-auto w-full border-collapse">
              <thead className="bg-blue-500">
                <tr>
                  {columns.map((column, index) => (
                    <th
                      key={index}
                      className={`px-4 py-3 text-left text-xs font-semibold text-white uppercase border ${
                        column.fieldId === "id"
                          ? "w-[150px]"
                          : column.fieldId === "action"
                          ? "w-[200px]"
                          : "flex-grow"
                      }`}
                    >
                      {column.renderHeader
                        ? column.renderHeader()
                        : column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index} className="animate-pulse">
                      {columns.map((_, colIndex) => (
                        <td
                          key={colIndex}
                          className="px-4 py-3 border text-gray-600"
                        >
                          <div className="h-4 bg-gray-200 rounded"></div>
                        </td>
                      ))}
                    </tr>
                  ))
                ) : isEmpty(data) ? (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="px-4 py-3 text-center text-sm text-gray-500 border"
                    >
                      No data available
                    </td>
                  </tr>
                ) : (
                  data.map((item, rowIndex) => (
                    <tr
                      key={rowIndex}
                      className="hover:bg-blue-100 transition-colors duration-200"
                      onClick={() => onRowClick && onRowClick(item)}
                    >
                      {columns.map((column, colIndex) => (
                        <td
                          key={colIndex}
                          className={`px-4 py-3 text-sm text-gray-700 border ${
                            column.fieldId === "id"
                              ? "w-[150px]"
                              : column.fieldId === "action"
                              ? "w-[200px]"
                              : ""
                          }`}
                        >
                          {column.render
                            ? column.render(item, handleEdit, handleDelete)
                            : (item as any)[column.fieldId]}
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
