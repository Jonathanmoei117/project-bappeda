"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2, Eye, EyeOff, Building2, UserCog } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/app/ui/button";
import { Field, FieldGroup, FieldLabel, FieldSeparator } from "@/app/ui/field";
import { Input } from "@/app/ui/input";
import { AlertNotification } from "@/app/ui/Alert";
import { OpdCombobox } from "@/components/search/combobox";
import { useLayananStore } from "@/types/layananStore";
import Link from "next/link";

type FormStatus = "idle" | "submitting";
type AccountType = "OPD" | "PEMDA" | "";

export function RegisterForm({ className, ...props }: React.ComponentProps<"form">) {
  const router = useRouter();
  const [status, setStatus] = useState<FormStatus>("idle");
  const [showPassword, setShowPassword] = useState(false);
  const [accountType, setAccountType] = useState<AccountType>("OPD");
  const { selectedOpd } = useLayananStore();

  // Input state
  const [nama, setNama] = useState("");
  const [nip, setNip] = useState("");
  const [jabatan, setJabatan] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!accountType) {
      return AlertNotification("Peringatan", "Silakan pilih tipe akun terlebih dahulu.", "warning", 2000, true);
    }
    if (accountType === "OPD" && !selectedOpd) {
      return AlertNotification("Peringatan", "Silakan pilih OPD terlebih dahulu.", "warning", 2000, true);
    }
    if (password !== confirmPassword) {
      return AlertNotification("Error", "Konfirmasi password tidak cocok.", "error", 2000, true);
    }

    setStatus("submitting");
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
      
      const endpoint = "/register";
      const role = accountType === "OPD" ? "opd" : "pemda";
      const bodyData = {
        nama,
        nip,
        jabatan,
        password,
        role: role,
        id_opd: accountType === "OPD" ? selectedOpd?.id_opd : 0,
      };

      const response = await fetch(`${apiUrl}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (
          response.status === 409 || 
          data.error?.toLowerCase().includes("nip") ||
          data.error?.toLowerCase().includes("duplicate")
        ) {
          AlertNotification("NIP Sudah Terdaftar", "Silakan gunakan NIP lain.", "warning", 3000, true);
        } else {
          AlertNotification("Registrasi Gagal", data.error || data.message || "Terjadi kesalahan.", "error", 2000, true);
        }
        return;
      }

      if (data.success) {
        AlertNotification("Registrasi Berhasil", "Anda akan diarahkan ke halaman login.", "success", 2000, false);
        setTimeout(() => router.push("/login"), 1500);
      } else {
        AlertNotification("Registrasi Gagal", data.message || "Terjadi kesalahan.", "error", 2000, true);
      }
    } catch (err) {
      console.error(err);
      AlertNotification("Kesalahan", "Tidak dapat terhubung ke server.", "error", 2000, true);
    } finally {
      setStatus("idle");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn("relative flex flex-col", className)} {...props}>
      <FieldGroup className="space-y-4 max-h-[75vh] overflow-y-auto pr-2">
        <style jsx>{`
          .scrollbar-custom::-webkit-scrollbar {
            width: 4px;
          }
          .scrollbar-custom::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 10px;
          }
          .scrollbar-custom::-webkit-scrollbar-thumb {
            background: #c1c1c1;
            border-radius: 10px;
          }
          .scrollbar-custom::-webkit-scrollbar-thumb:hover {
            background: #a8a8a8;
          }
        `}</style>

        <div className="flex flex-col items-center gap-1 text-center mb-2">
          <Image src="/bpd/3bg.png" alt="Logo" width={60} height={60} />
          <h1 className="text-xl font-bold">Buat Akun Baru</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Silakan isi data untuk membuat akun Anda
          </p>
        </div>

        <Field>
          <FieldLabel className="text-sm">Tipe Akun</FieldLabel>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={accountType === "OPD" ? "default" : "outline"}
              className="flex-1 flex items-center justify-center gap-2 py-2 text-sm"
              onClick={() => setAccountType("OPD")}
            >
              <Building2 className="w-4 h-4" /> OPD
            </Button>
            <Button
              type="button"
              variant={accountType === "PEMDA" ? "default" : "outline"}
              className="flex-1 flex items-center justify-center gap-2 py-2 text-sm"
              onClick={() => setAccountType("PEMDA")}
            >
              <UserCog className="w-4 h-4" /> PEMDA
            </Button>
          </div>
        </Field>

        {accountType === "OPD" && (
          <Field>
            <FieldLabel className="text-sm">Pilih OPD</FieldLabel>
            <OpdCombobox />
          </Field>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="nama" className="text-sm">Nama Lengkap</FieldLabel>
            <Input 
              id="nama" 
              type="text" 
              placeholder="Masukkan nama lengkap" 
              value={nama} 
              onChange={(e) => setNama(e.target.value)} 
              required 
              className="py-2 text-sm"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="nip" className="text-sm">NIP</FieldLabel>
            <Input 
              id="nip" 
              type="text" 
              placeholder="Masukkan NIP" 
              value={nip} 
              onChange={(e) => setNip(e.target.value)} 
              required 
              className="py-2 text-sm"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="jabatan" className="text-sm">Jabatan</FieldLabel>
            <Input 
              id="jabatan" 
              type="text" 
              placeholder="Masukkan jabatan" 
              value={jabatan} 
              onChange={(e) => setJabatan(e.target.value)} 
              required 
              className="py-2 text-sm"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="password" className="text-sm">Password</FieldLabel>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="py-2 text-sm pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                tabIndex={-1}
              >
                {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="confirmPassword" className="text-sm">Konfirmasi Password</FieldLabel>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="Ulangi password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="py-2 text-sm"
          />
        </Field>

        <Field className="pt-2">
          <Button type="submit" className="w-full bg-blue-500 text-white hover:bg-blue-400 py-2" disabled={status !== "idle"}>
            {status === "submitting" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Memproses...
              </>
            ) : (
              "Daftar Sekarang"
            )}
          </Button>
        </Field>

        <FieldSeparator className="text-sm">Sudah punya akun?</FieldSeparator>

        <Field>
          <Link href="/login" className="block">
            <Button
              variant="outline"
              type="button"
              className="w-full bg-gray-100 text-gray-600 hover:bg-gray-200 flex items-center justify-center gap-2 py-2 text-sm"
            >
              Masuk ke Akun
            </Button>
          </Link>
        </Field>
      </FieldGroup>
    </form>
  );
}