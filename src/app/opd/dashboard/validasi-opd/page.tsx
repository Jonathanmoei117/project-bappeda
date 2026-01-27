"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Building2, Globe, ArrowRight, House } from "lucide-react";
import { Card, CardContent } from "@/app/ui/card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/app/ui/breadcrumb";

export default function PengajuanPage() {
  return (
    <div className="px-4 py-6 w-full min-h-screen">
      <div className="mb-8 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink 
                href="/opd/dashboard" 
                className="flex items-center gap-2 text-lg text-gray-600 hover:text-gray-900 transition-colors"
              >
                <House className="w-5 h-5" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
              Validasi
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="max-w-6xl mx-auto">
        <Card className="bg-white shadow-md border border-gray-200 rounded-md overflow-hidden">
          <CardContent className="p-8 md:p-12">
            <div className="text-center mb-12">
              {/* UPDATE JUDUL UTAMA */}
              <h1 className="text-3xl md:text-4xl font-extrabold text-[#24364B] mb-3">
                Portal Validasi Pengajuan
              </h1>
              {/* UPDATE SUB-JUDUL */}
              <p className="text-gray-500 text-lg max-w-2xl mx-auto">
                Kelola aliran data yang masuk. Tentukan jalur verifikasi berdasarkan asal instansi pemohon untuk efisiensi layanan.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-2 md:px-4">
              
              {/* KARTU INTERNAL */}
              <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }} className="h-full">
                <Link href="/opd/dashboard/validasi-opd/internal" className="block h-full">
                  <Card className="h-full border-gray-200 overflow-hidden bg-gradient-to-r from-gray-100 to-gray-300 hover:shadow-xl transition-all duration-300 group relative rounded-xl">

                    <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white opacity-20 blur-3xl transition-all duration-500 group-hover:bg-white/40"></div>
                    
                    <CardContent className="p-8 flex flex-col items-start h-full relative z-10">
                      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm text-gray-700 transition-transform duration-300 group-hover:scale-110">
                        <Building2 className="w-8 h-8" />
                      </div>

                      {/* UPDATE TEXT INTERNAL */}
                      <h3 className="mb-3 text-2xl font-bold tracking-tight text-gray-900">
                        Validasi Internal OPD
                      </h3>
                      <p className="mb-8 flex-1 text-base leading-relaxed text-gray-600">
                        Verifikasi permohonan layanan administratif yang diajukan antar bidang dalam satu lingkup OPD.
                      </p>

                      <div className="mt-auto flex items-center font-bold text-gray-900 transition-all group-hover:translate-x-2">
                        Mulai Validasi
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>

              {/* KARTU EKSTERNAL */}
              <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }} className="h-full">
                <Link href="/opd/dashboard/validasi-opd/eksternal" className="block h-full">
                  <Card className="h-full border-none overflow-hidden bg-gradient-to-r from-blue-500 to-cyan-400 hover:shadow-xl transition-all duration-300 group relative rounded-xl">
                    <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white opacity-10 blur-3xl transition-all duration-500 group-hover:bg-white/20"></div>

                    <CardContent className="p-8 flex flex-col items-start h-full relative z-10">
                      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm text-white shadow-sm transition-transform duration-300 group-hover:scale-110">
                        <Globe className="w-8 h-8" />
                      </div>

                      {/* UPDATE TEXT EKSTERNAL */}
                      <h3 className="mb-3 text-2xl font-bold tracking-tight text-white">
                        Validasi Lintas Instansi
                      </h3>
                      <p className="mb-8 flex-1 text-base leading-relaxed text-blue-50">
                        Tinjau dan setujui permohonan layanan yang masuk dari instansi luar, publik, atau mitra daerah.
                      </p>

                      <div className="mt-auto flex items-center font-bold text-white transition-all group-hover:translate-x-2">
                        Mulai Validasi
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>

            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}