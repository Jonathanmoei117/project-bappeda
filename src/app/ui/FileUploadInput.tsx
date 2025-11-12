'use client';

import { useState, LegacyRef, ReactNode } from 'react';
import { toast } from 'react-hot-toast'; // Kita pakai toast untuk error
import { FileIcon, ImageIcon, UploadCloud } from 'lucide-react'; // Impor ikon yang mungkin
 
// Definisikan 'kontrak' atau props yang bisa diterima komponen ini
type FileUploadInputProps = {
  label: string;
  inputId: string;
  name: string;
  accept: string; // Tipe file, cth: "application/pdf"
  selectedFile: File | null; // File yang sedang dipilih
  inputRef: LegacyRef<HTMLInputElement> | undefined; // Ref untuk reset
  emptyIcon: ReactNode; // Ikon saat kosong (cth: <FileIcon />)
  detailButtonText: string; // Teks tombol (cth: "Detail PDF")

  // Fungsi yang akan dipanggil saat ada interaksi
  onFileChange: (file: File) => void; // Saat file baru dipilih
  onFileRemove: () => void; // Saat tombol 'x' diklik
  onDetailClick: () => void; // Saat tombol "Detail" diklik
};

export default function FileUploadInput({
  label,
  inputId,
  name,
  accept,
  selectedFile,
  inputRef,
  emptyIcon,
  detailButtonText,
  onFileChange,
  onFileRemove,
  onDetailClick,
}: FileUploadInputProps) {
  
  // Komponen ini mengurus state 'isDragging' miliknya sendiri
  const [isDragging, setIsDragging] = useState(false);

  // Fungsi internal untuk validasi tipe file
  const validateFileType = (file: File): boolean => {
    const acceptedTypes = accept.split(',').map(t => t.trim());
    return acceptedTypes.includes(file.type);
  };

  // Handler internal saat file di-drop
  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (validateFileType(file)) {
        onFileChange(file); // Laporkan file yang valid ke parent
      } else {
        toast.error(`File tidak valid. Harap unggah: ${accept}`);
      }
      e.dataTransfer.clearData();
    }
  };

  // Handler internal untuk input file (saat klik "Unggah")
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (validateFileType(file)) {
        onFileChange(file); // Laporkan file yang valid ke parent
      } else {
        toast.error(`File tidak valid. Harap unggah: ${accept}`);
        // Reset input jika file tidak valid
        if (e.target) e.target.value = "";
      }
    }
  };

  // Handler internal untuk drag-n-drop UI
  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // Handler untuk tombol hapus
  const handleRemoveClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onFileRemove(); // Panggil fungsi remove dari parent
  };

  // Handler untuk tombol detail
  const handleDetailClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onDetailClick(); // Panggil fungsi detail dari parent
  };

  return (
    <div className="space-y-2">
      {/* 1. Label Teks (15. ... / 16. ...) */}
      <label className="text-sm font-semibold text-black">
        {label} <span className="text-red-500">*</span>
      </label>

      {/* 2. Dropzone / Kotak File */}
      <label
        htmlFor={inputId}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md cursor-pointer transition 
          ${
            isDragging
              ? "border-sky-600 bg-sky-50"
              : selectedFile
              ? "border-black bg-gray-50"
              : "border-gray-400 hover:bg-gray-50"
          }`}
      >
        <div className="space-y-1 text-center w-full">
          
          {/* === TAMPILAN SAAT ADA FILE === */}
          {selectedFile ? (
            <div className="text-left w-full">
              <p className="font-semibold text-green-600 mb-2">
                File Terpilih:
              </p>
              <div className="flex justify-between items-start bg-gray-100 p-2 pl-3 rounded-md">
                
                {/* Info File (Nama & Ukuran) */}
                <div className="flex-1 min-w-0 pr-2">
                  <p
                    className="text-sm font-medium break-words text-gray-800 leading-snug"
                    title={selectedFile.name}
                  >
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>

                {/* Tombol "Detail" & "Hapus" */}
                <div className="flex-shrink-0 flex flex-col sm:flex-row sm:items-center sm:space-x-2 space-y-1 sm:space-y-0">
                  <button
                    type="button"
                    onClick={handleDetailClick}
                    className="font-medium text-sky-600 hover:text-sky-500 hover:underline text-sm"
                    title={detailButtonText}
                  >
                    {detailButtonText}
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveClick}
                    className="text-red-500 hover:text-red-700 font-bold text-lg leading-none"
                    title="Hapus file"
                  >
                    &times;
                  </button>
                </div>
              </div>
            </div>

          /* === TAMPILAN SAAT KOSONG === */
          ) : (
            <>
              {emptyIcon}
              <div className="flex text-sm text-gray-600 justify-center">
                <span className="relative bg-white rounded-md font-medium text-sky-600 hover:text-sky-500">
                  Unggah file
                </span>
                <p className="pl-1">atau seret dan lepas</p>
              </div>
              <p className="text-xs text-gray-500">
                {accept.split(',').map(t => t.split('/')[1]?.toUpperCase()).join(', ')}
              </p>
            </>
          )}

          {/* Input file yang disembunyikan */}
          <input
            ref={inputRef}
            id={inputId}
            name={name}
            type="file"
            className="sr-only"
            onChange={handleFileChange}
            accept={accept}
          />
        </div>
      </label>
    </div>
  );
}