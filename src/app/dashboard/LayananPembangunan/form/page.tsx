"use client"

import React, { useState, ChangeEvent, FormEvent, useEffect } from "react"
import axios from "axios"
import Cookies from "js-cookie"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/app/ui/card"
import { Input } from "@/app/ui/input"
import { Label } from "@/app/ui/label"
import { Textarea } from "@/app/ui/textarea"
import { Button } from "@/app/ui/button"
import {
  FileText,
  User,
  Building,
  CalendarDays,
  UploadCloud,
  Loader2,
  CheckCircle2,
  XCircle,
  File as FileIcon,
} from "lucide-react"

// Tipe untuk status form
type FormStatus = "idle" | "submitting" | "success" | "error"

// Tipe untuk data form, sesuai models.go
interface FormState {
  user_opd_id: string
  judul_kegiatan: string
  deskripsi: string
  nama_pemohon: string
  nip_pemohon: string
  instansi_pemohon: string
  periode_mulai: string
  periode_selesai: string
}

// Komponen Modal untuk feedback
const StatusModal = ({
  status,
  message,
}: {
  status: FormStatus
  message: string
}) => {
  if (status === "idle") return null

  const statusConfig = {
    submitting: { icon: <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />, title: "Memproses..." },
    success: { icon: <CheckCircle2 className="h-12 w-12 text-green-500" />, title: "Berhasil!" },
    error: { icon: <XCircle className="h-12 w-12 text-red-500" />, title: "Gagal" },
    idle: { icon: null, title: "" }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-xl p-8 flex flex-col items-center gap-4 w-72 text-center">
        {statusConfig[status].icon}
        <p className="text-lg font-medium text-gray-800">{statusConfig[status].title}</p>
        <p className="text-sm text-gray-500">{message}</p>
      </div>
    </div>
  )
}

export default function FormLayananPembangunan() {
  const [form, setForm] = useState<FormState>({
    user_opd_id: "", // Akan diisi dari cookie
    judul_kegiatan: "",
    deskripsi: "",
    nama_pemohon: "",
    nip_pemohon: "",
    instansi_pemohon: "",
    periode_mulai: "",
    periode_selesai: "",
  })

  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState<FormStatus>("idle")
  const [statusMessage, setStatusMessage] = useState("")
  
  // Mengambil user ID dari cookie saat komponen pertama kali dimuat
  useEffect(() => {
    const userDataCookie = Cookies.get("user_data")
    if (userDataCookie) {
      const parsedData = JSON.parse(userDataCookie)
      if (parsedData && parsedData.user && parsedData.user.id) {
        setForm((prev) => ({ ...prev, user_opd_id: String(parsedData.user.id) }))
      }
    }
  }, [])

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0])
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setStatus("submitting")
    setStatusMessage("Mengirim data pengajuan, mohon tunggu...")

    const fd = new FormData()
    Object.entries(form).forEach(([key, value]) => {
      fd.append(key, value)
    })
    if (file) {
      fd.append("berkas_pengajuan", file)
    }

    try {
      await axios.post("http://localhost:8080/api/layanan/pembangunan", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      
      setStatus("success")
      setStatusMessage("Pengajuan Anda telah berhasil dikirim!")
      
      // Reset form setelah berhasil
      setTimeout(() => {
        setForm({
          user_opd_id: form.user_opd_id, // Pertahankan user_opd_id
          judul_kegiatan: "", deskripsi: "", nama_pemohon: "", nip_pemohon: "",
          instansi_pemohon: "", periode_mulai: "", periode_selesai: "",
        })
        setFile(null)
        setStatus("idle")
      }, 2000)

    } catch (err: any) {
      const errorMessage = err.response?.data?.error || "Terjadi kesalahan pada server."
      setStatus("error")
      setStatusMessage(errorMessage)
      
      setTimeout(() => {
        setStatus("idle")
      }, 2500)
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <StatusModal status={status} message={statusMessage} />
      <form onSubmit={handleSubmit}>
        <Card className="shadow-lg bg-white">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Form Pengajuan Layanan Pembangunan</CardTitle>
            <CardDescription>Isi semua data yang diperlukan di bawah ini untuk mengajukan layanan baru.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Bagian Informasi Kegiatan */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">Informasi Kegiatan</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="judul_kegiatan" className="flex items-center gap-2"><FileText size={16} />Judul Kegiatan</Label>
                  <Input id="judul_kegiatan" name="judul_kegiatan" placeholder="cth: Pembangunan Jembatan Merah Putih" value={form.judul_kegiatan} onChange={handleChange} required />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="deskripsi">Deskripsi Singkat</Label>
                  <Textarea id="deskripsi" name="deskripsi" placeholder="Jelaskan secara singkat mengenai kegiatan yang diajukan..." value={form.deskripsi} onChange={handleChange} />
                </div>
              </div>
            </div>

            {/* Bagian Informasi Pemohon */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">Informasi Pemohon</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="nama_pemohon" className="flex items-center gap-2"><User size={16} />Nama Pemohon</Label>
                  <Input id="nama_pemohon" name="nama_pemohon" placeholder="Masukkan nama lengkap" value={form.nama_pemohon} onChange={handleChange} required />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="nip_pemohon">NIP Pemohon (Opsional)</Label>
                  <Input id="nip_pemohon" name="nip_pemohon" placeholder="Masukkan NIP jika ada" value={form.nip_pemohon} onChange={handleChange} />
                </div>
                 <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="instansi_pemohon" className="flex items-center gap-2"><Building size={16} />Instansi Pemohon</Label>
                  <Input id="instansi_pemohon" name="instansi_pemohon" placeholder="cth: Dinas Pekerjaan Umum" value={form.instansi_pemohon} onChange={handleChange} required />
                </div>
              </div>
            </div>
            
            {/* Bagian Periode & Berkas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">Periode Pelaksanaan</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <div className="space-y-2">
                     <Label htmlFor="periode_mulai" className="flex items-center gap-2"><CalendarDays size={16} />Tanggal Mulai</Label>
                     <Input id="periode_mulai" name="periode_mulai" type="date" value={form.periode_mulai} onChange={handleChange} />
                   </div>
                   <div className="space-y-2">
                     <Label htmlFor="periode_selesai">Tanggal Selesai</Label>
                     <Input id="periode_selesai" name="periode_selesai" type="date" value={form.periode_selesai} onChange={handleChange} />
                   </div>
                </div>
               </div>

               <div className="space-y-4">
                <h3 className="text-lg font-semibold border-b pb-2">Dokumen Pendukung</h3>
                <Label htmlFor="berkas_pengajuan" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <UploadCloud className="w-8 h-8 mb-4 text-gray-500" />
                        <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Klik untuk mengunggah</span> atau seret file</p>
                        <p className="text-xs text-gray-500">PDF, DOCX, PNG, JPG (MAX. 10MB)</p>
                    </div>
                    <Input id="berkas_pengajuan" type="file" className="hidden" onChange={handleFileChange} />
                </Label>
                {file && (
                    <div className="flex items-center justify-between p-2 mt-2 bg-gray-100 rounded-md">
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                            <FileIcon size={16} />
                            <span>{file.name}</span>
                        </div>
                        <button type="button" onClick={() => setFile(null)} className="text-red-500 hover:text-red-700">
                            <XCircle size={18} />
                        </button>
                    </div>
                )}
               </div>
            </div>
            
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button type="submit" size="lg" disabled={status === 'submitting' || status === 'success'}>
              {status === 'submitting' ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Mengirim...</>
              ) : (
                'Ajukan Layanan'
              )}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  )
}
