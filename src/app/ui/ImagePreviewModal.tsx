'use client'; // Karena menggunakan useState, useEffect, dan event onClick

import { useState, useEffect } from 'react';

// Tentukan tipe props
interface ImagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageFile: File | null;
}

export default function ImagePreviewModal({ isOpen, onClose, imageFile }: ImagePreviewModalProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);

  // Efek ini akan membuat URL lokal untuk file gambar
  // dan membersihkannya (revoke) saat komponen di-unmount
  // atau saat file berubah untuk menghindari memory leak.
  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setImageSrc(url);

      // Cleanup function
      return () => {
        URL.revokeObjectURL(url);
        setImageSrc(null);
      };
    }
  }, [imageFile]); // Hanya jalankan jika imageFile berubah

  // Jangan render apapun jika modal tidak terbuka atau tidak ada file
  if (!isOpen || !imageFile || !imageSrc) {
    return null;
  }

  return (
    <div 
      // Overlay gelap di latar belakang
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
      onClick={onClose} // Klik di luar gambar akan menutup modal
    >
      <div 
        className="relative bg-white p-4 rounded-lg max-w-3xl max-h-[90vh]"
        onClick={(e) => e.stopPropagation()} // Mencegah modal tertutup saat diklik di area gambar
      >
        {/* Tombol Close (X) */}
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-3 -right-3 bg-white text-gray-800 rounded-full w-10 h-10 font-bold text-2xl flex items-center justify-center shadow-lg hover:bg-gray-200 z-10"
        >
          &times;
        </button>
        
        {/* Gambar Preview Ukuran Besar */}
        <img 
          src={imageSrc} 
          alt="Preview Gambar Alur" 
          className="w-full h-full object-contain max-h-[calc(90vh-2rem)]" // Pastikan gambar tidak terlalu tinggi
        />
      </div>
    </div>
  );
}