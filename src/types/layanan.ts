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

export interface LayananPembangunan {
  id: number;
  user_opd_id: number;
  jenis_layanan: string;
  judul_kegiatan: string;
  deskripsi: string;
  status: string;
  tanggal_kegiatan: string;
  lokasi: string;
  catatan: string;
  created_at: string;
  id_validator_pemda: number | null;
  status_validasi: string;
  keterangan_validasi: string;
  tanggal_validasi: string | null;
  user_opd: User;
  validator_pemda: User | null;
}

// Interface untuk Layanan Informasi Publik dan Pengaduan
export interface LayananInformasiPengaduan {
  id: number;
  user_opd_id: number;
  jenis_permintaan: string;
  kode_registrasi: string;
  nama_pemohon: string;
  kontak_pemohon: string;
  detail_isi: string;
  status: string;
  catatan_tindak_lanjut: string;
  created_at: string;
  id_validator_pemda: number | null;
  status_validasi: string;
  keterangan_validasi: string;
  tanggal_validasi: string | null;
  user_opd: User;
  validator_pemda: User | null;
}