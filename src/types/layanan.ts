// File: frontend/types/layanan.ts
// Deskripsi: Tipe data ini mendefinisikan struktur objek JSON yang diterima dari backend Go.
// Strukturnya sudah diperbarui sesuai dengan models.go yang memisahkan setiap jenis layanan.

/**
 * Tipe untuk data master Organisasi Perangkat Daerah (OPD).
 * Sesuai dengan struct `OPD` di Go.
 */
export interface OPD {
  id: number;
  nama_opd: string;
  alamat_opd: string;
}

/**
 * Tipe untuk pengguna dari Pemerintah Daerah (Pemda) yang melakukan validasi.
 * Sesuai dengan struct `UserPemda` di Go (tanpa username).
 */
export interface UserPemda {
  id: number;
  nama: string;
  nip: string; // NIP digunakan sebagai identifier
  jabatan: string;
  created_at: string; // time.Time di Go menjadi string (ISO 8601) di JSON
}

/**
 * Tipe untuk pengguna dari OPD yang menginput data layanan.
 * Memiliki relasi ke data OPD-nya.
 * Sesuai dengan struct `UserOPD` di Go (tanpa username).
 */
export interface UserOPD {
  id: number;
  opd_id: number;
  nama: string;
  nip: string; // NIP digunakan sebagai identifier
  jabatan: string;
  created_at: string;
  opd: OPD; // Objek OPD akan di-preload dan disertakan di sini
}

/**
 * Tipe spesifik untuk status validasi agar lebih aman (type-safe).
 */
export type StatusValidasi = "Menunggu Validasi" | "Disetujui" | "Ditolak";


// ==============================================================================
// TIPE UTAMA UNTUK SETIAP JENIS LAYANAN
// Struktur ini menggantikan interface Layanan dan Validasi yang terpusat.
// ==============================================================================

/**
 * Tipe untuk Layanan Pembangunan.
 * Sesuai dengan struct `LayananPembangunan` di Go.
 * Sudah termasuk field untuk validasi.
 */
export interface LayananPembangunan {
  id: number;
  user_opd_id: number;
  judul_kegiatan: string;
  deskripsi: string;
  nama_pemohon: string;
  nip_pemohon: string | null;
  instansi_pemohon: string;
  periode_mulai: string | null;
  periode_selesai: string | null;
  berkas_pengajuan_path: string | null;
  status_proses: string;
  created_at: string;
  
  // Kolom Validasi (langsung di dalam tipe ini)
  id_validator_pemda: number | null;
  status_validasi: StatusValidasi;
  keterangan_validasi: string;
  tanggal_validasi: string | null;
  
  // Data relasional yang di-preload
  user_opd: UserOPD;
  validator_pemda: UserPemda | null; // Bisa null jika belum divalidasi
}

/**
 * Tipe untuk Layanan Administrasi.
 * Sesuai dengan struct `LayananAdministrasi` di Go.
 * Sudah termasuk field untuk validasi.
 */
export interface LayananAdministrasi {
  id: number;
  user_opd_id: number;
  judul_kegiatan: string;
  deskripsi: string;
  nama_pemohon: string;
  nip_pemohon: string | null;
  instansi_pemohon: string;
  periode_mulai: string | null;
  periode_selesai: string | null;
  berkas_pengajuan_path: string | null;
  status_proses: string;
  created_at: string;

  // Kolom Validasi (langsung di dalam tipe ini)
  id_validator_pemda: number | null;
  status_validasi: StatusValidasi;
  keterangan_validasi: string;
  tanggal_validasi: string | null;

  // Data relasional yang di-preload
  user_opd: UserOPD;
  validator_pemda: UserPemda | null;
}

/**
 * Tipe untuk Layanan Informasi & Pengaduan.
 * Sesuai dengan struct `LayananInformasiPengaduan` di Go.
 * Sudah termasuk field untuk validasi.
 */
export interface LayananInformasiPengaduan {
  id: number;
  user_opd_id: number;
  judul_kegiatan: string;
  deskripsi: string;
  nama_pemohon: string;
  nip_pemohon: string | null;
  instansi_pemohon: string;
  berkas_pengajuan_path: string | null;
  status_proses: string;
  created_at: string;

  // Kolom Validasi (langsung di dalam tipe ini)
  id_validator_pemda: number | null;
  status_validasi: StatusValidasi;
  keterangan_validasi: string;
  tanggal_validasi: string | null;

  // Data relasional yang di-preload
  user_opd: UserOPD;
  validator_pemda: UserPemda | null;
}
