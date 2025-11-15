'use client'; 

import { useState, useEffect } from 'react';

// Tentukan tipe props
interface PdfPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfFile: File | null;
}

export default function PdfPreviewModal({ isOpen, onClose, pdfFile }: PdfPreviewModalProps) {
  const [pdfSrc, setPdfSrc] = useState<string | null>(null);

  // Efek untuk membuat & membersihkan URL objek dari file
  useEffect(() => {
    if (pdfFile) {
      const url = URL.createObjectURL(pdfFile);
      setPdfSrc(url);

      // Cleanup function untuk menghindari memory leak
      return () => {
        URL.revokeObjectURL(url);
        setPdfSrc(null);
      };
    }
  }, [pdfFile]); // Jalankan hanya jika pdfFile berubah

  // Jangan render apapun jika modal tidak terbuka atau tidak ada file
  if (!isOpen || !pdfFile || !pdfSrc) {
    return null;
  }

  return (
    <div 
      // Overlay gelap di latar belakang
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
      onClick={onClose} // Klik di luar akan menutup modal
    >
      <div 
        // Buat modal lebih besar untuk PDF viewer
        className="relative bg-white p-4 rounded-lg w-full max-w-4xl h-[90vh]"
        onClick={(e) => e.stopPropagation()} // Mencegah modal tertutup saat diklik di area dalam
      >
        {/* Tombol Close (X) */}
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-3 -right-3 bg-white text-gray-800 rounded-full w-10 h-10 font-bold text-2xl flex items-center justify-center shadow-lg hover:bg-gray-200 z-10"
        >
          &times;
        </button>
        
        {/* Embed PDF menggunakan iframe */}
        <iframe 
          src={pdfSrc} 
          title={pdfFile.name} 
          className="w-full h-full rounded-b-lg" // h-full akan mengisi tinggi parent (90vh)
          frameBorder="0"
        />
      </div>
    </div>
  );
}
