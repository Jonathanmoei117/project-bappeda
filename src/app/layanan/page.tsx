import React from "react";
import PemohonForm from "@/components/landing/form/pemohon";
import PolygonBackground from "@/app/ui/PolygonBackground";

export default function Page() {
  return (
    <div className="relative w-full min-h-screen overflow-hidden">
      {/* Background dengan Polygon */}
      <div className="fixed inset-0 -z-50 bg-gradient-to-br from-[#f2fcfe] to-[#1c92d2]">
        <PolygonBackground />
      </div>
      
      {/* Konten Utama */}
      <div className="relative z-10">
        <PemohonForm />
      </div>
    </div>
  );
}