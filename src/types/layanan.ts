// File: frontend/types/layanan.ts

// Tipe untuk User yang di-preload
interface User {
  id: number;
  nama: string;
  username: string;
}

// Tipe ini harus cocok persis dengan response JSON dari backend Go Anda
export interface LayananAdministrasi {
  id: number;
  user_opd_id: number;
  jenis_fasilitasi: string;
  nama_pemohon: string;
  nama_instansi: string;
  judul_kegiatan: string;
  surat_pengantar_path: string;
  periode_mulai: string;
  periode_selesai: string;
  status_permohonan: string;
  created_at: string;
  id_validator_pemda: number | null;
  status_validasi: string;
  keterangan_validasi: string;
  tanggal_validasi: string | null;
  user_opd: User;
  validator_pemda: User | null;
}

// Anda juga bisa menambahkan interface untuk layanan lain di sini
// export interface LayananPembangunan { ... }