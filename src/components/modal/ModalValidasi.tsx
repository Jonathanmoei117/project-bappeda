"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactDOM from "react-dom";
import { Button } from "@/app/ui/button";
import { Textarea } from "@/app/ui/textarea";
import { StatusValidasi } from "@/types/layanan";

interface ModalValidasiProps {
  isOpen: boolean;
  onClose: () => void;
  status: StatusValidasi | string; // Update: Support string juga
  onSubmit: (keterangan: string) => Promise<void>;
  isLoading?: boolean;
}

const ModalValidasi: React.FC<ModalValidasiProps> = ({
  isOpen,
  onClose,
  status,
  onSubmit,
  isLoading = false,
}) => {
  const [keterangan, setKeterangan] = useState("");

  const handleSubmit = async () => {
    if (!keterangan.trim()) {
      return;
    }
    
    try {
      await onSubmit(keterangan.trim());
      setKeterangan(""); // Reset form setelah submit berhasil
    } catch (error) {
      // Error handling dilakukan di parent component
      console.error("Error submitting validation:", error);
    }
  };

  const handleClose = () => {
    setKeterangan("");
    onClose();
  };

  const getModalConfig = () => {
    if (status === "Disetujui") {
      return {
        title: "Terima", // Lebih umum (hapus "Layanan")
        description: "Masukkan catatan penerimaan ini",
        confirmText: "Terima",
        confirmColor: "bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800",
      };
    } else {
      return {
        title: "Tolak", // Lebih umum (hapus "Layanan")
        description: "Masukkan alasan penolakan ini",
        confirmText: "Tolak",
        confirmColor: "bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800",
      };
    }
  };

  const config = getModalConfig();

  if (typeof window === "undefined") return null;

  return ReactDOM.createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleClose}
          />

          {/* Modal Content */}
          <motion.div
            className="fixed inset-0 z-[110] flex items-center justify-center p-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <motion.div
              className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800">
                  {config.title}
                </h2>
                <p className="text-gray-600 mt-1 text-sm">
                  {config.description}
                </p>
              </div>

              {/* Body */}
              <div className="p-6">
                <Textarea
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder="Tulis keterangan di sini..."
                  className="w-full h-32 resize-none"
                  disabled={isLoading}
                />
                {!keterangan.trim() && (
                  <p className="text-red-500 text-sm mt-2">
                    Keterangan wajib diisi!
                  </p>
                )}
              </div>

              {/* Footer */}
              <div className="flex gap-3 justify-end p-6 border-t border-gray-200">
                <Button
                  onClick={handleClose}
                  disabled={isLoading}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Batal
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={!keterangan.trim() || isLoading}
                  className={`${config.confirmColor} text-white px-4 py-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {isLoading ? "Memproses..." : config.confirmText}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default ModalValidasi;