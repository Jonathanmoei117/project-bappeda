"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactDOM from "react-dom";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children?: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  // Kalau belum di-render di browser, jangan render portal (mencegah error SSR)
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
            onClick={onClose}
          />

          {/* === Modal Box === */}
          <motion.div
            className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center"
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={onClose}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md mx-4"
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
    document.body // ← ini yang bikin modal dirender "global"
  );
};

export default Modal;
