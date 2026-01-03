"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactDOM from "react-dom";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children?: React.ReactNode;
  closeOnOverlayClick?: boolean; // Tambahkan ini
  closeOnEsc?: boolean;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  closeOnOverlayClick = true, // Default true
  closeOnEsc = true // Default true
}) => {
  // Kalau belum di-render di browser, jangan render portal (mencegah error SSR)
  React.useEffect(() => {
    if (!closeOnEsc) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
    }

    return () => {
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose, closeOnEsc]);

  if (typeof window === "undefined") return null;


  return ReactDOM.createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* === Layer Blur === */}
          <motion.div
            className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeOnOverlayClick ? onClose : undefined} // ← PERBAIKAN DI SINI
          />

          {/* === Modal Box === */}
          <motion.div
            className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center"
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={closeOnOverlayClick ? onClose : undefined} // ← DAN DI SINI
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-[900px] mx-4 sm:mx-auto overflow-y-auto"
            >
              {title && (
                <h2 className="text-lg font-semibold mb-3 border-b pb-2 text-gray-800">
                  {title}
                </h2>
              )}
              <div>{children}</div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default Modal;
