// File: src/types/layanan.ts
// Deskripsi: Definisi tipe data yang disinkronkan dengan struktur backend Go terbaru.
// Mencakup master data (OPD, User) dan transaksi (FormPengajuan & FormPemohon).

/**
 * Tipe untuk data master Organisasi Perangkat Daerah (OPD).
 */
export interface OPD {
  id_opd: number;
  nama_opd: string;
  alamat_opd: string;
  created_at: string;
  updated_at?: string; // Optional jika tidak selalu dikirim
}

/**
 * Tipe untuk pengguna dari Pemerintah Daerah (Pemda) yang melakukan validasi.
 */
export interface UserPemda {
  id_user_pemda: number;
  nama: string;
  nip: string;
  jabatan: string;
  created_at: string;
}

/**
 * Tipe untuk pengguna dari OPD yang menginput data layanan.
 */
export interface UserOPD {
  id_user_opd: number;
  id_opd: number;
  nama: string;
  nip: string;
  jabatan: string;
  created_at: string;
  
  // Relasi
  opd: OPD;
}

/**
 * Tipe spesifik untuk status validasi agar lebih aman (type-safe).
 */
export type StatusValidasi = "Menunggu Validasi" | "Disetujui" | "Ditolak";

/**
 * Tipe untuk Standar Pelayanan (Master Atribut Standar).
 */
export interface JenisPelayanan {
  // ATRIBUT PRIMER & FK
  id_jenis_pelayanan: number;
  id_opd: number;
  id_validator_pemda?: number;

  // --- ATRIBUT STANDAR PELAYANAN ---
  nama_standar: string;
  dasar_hukum: string;
  persyaratan: string;
  sistem_mekanisme_prosedur_path: string;
  waktu_pelayanan: string;
  biaya_tarif: string;
  produk_pelayanan: string;
  fasilitas: string;
  kompetensi_pelaksana: string;
  pengawasan_internal: string;
  jumlah_pelaksana: number;
  jaminan_pelayanan: string;
  saran_dan_masukan: string;
  jaminan_keamanan: string;
  evaluasi_kinerja: string;

  // --- KOLOM STATUS & WAKTU VALIDASI STANDAR ---
  status_validasi: StatusValidasi;
  keterangan_validasi?: string;
  tanggal_validasi?: string;
  created_at: string;

  // Relasi
  opd: OPD;
  validator_pemda?: UserPemda;
}

// ==============================================================================
// TIPE TRANSAKSI (FORM & PENGAJUAN)
// ==============================================================================

/**
 * Interface untuk Data Pemohon (Formulir Awal/Identitas Pemohon).
 * Digunakan biasanya untuk data pemohon dari masyarakat umum (Publik).
 */
export interface FormPemohon {
  id_form_pemohon?: number; // Optional karena saat submit (POST) belum ada ID
  id_user_opd_input?: number;
  id_opd: number;
  jenis_layanan?: number; // Seringkali dikirim sebagai ID saat submit

  // --- Data Pemohon ---
  nama_lengkap: string;
  nik: string;
  alamat: string | null;
  nomor_hp: string | null;
  email: string | null;
  
  // --- Detail Tambahan (Sering dipakai di form publik) ---
  judul: string;
  deskripsi: string;
  dokumen: File | null; // Untuk handling file upload di frontend (bukan dari API response)

  created_at?: string;

  // Relasi (Optional karena tidak selalu di-load)
  user_opd_input?: UserOPD;
  opd?: OPD;
}

/**
 * FormPengajuan merepresentasikan tabel transaksi utama untuk pengajuan layanan (Internal/Resmi).
 * Struktur ini disesuaikan dengan models.go backend terbaru.
 */
export interface FormPengajuan {
  id_form_pengajuan: number;

  // Foreign Keys
  id_user_opd: number;
  id_jenis_pelayanan: number;
  id_validator_pemda: number | null;
  id_opd: number; // Tambahan jika di backend ada field ini langsung

  // --- DATA PEMOHON & INSTANSI ---
  // Perhatikan: Backend temanmu pakai 'nama_pemohon', punyamu 'nama_pemohon_lengkap'.
  // Saya standarisasi mengikuti pola backend umum (biasanya 'nama_pemohon' atau disesuaikan field DB).
  // Jika backendmu pakai 'nama_pemohon_lengkap', ubah kembali. Di sini saya ikuti struktur temanmu.
  nama_pemohon: string; 
  nip_pemohon: string | null;
  instansi_pemohon: string;
  
  // --- DETAIL PENGAJUAN ---
  judul_kegiatan: string; // Temanmu pakai ini, punyamu 'judul_pengajuan'. Cek backend mana yang benar.
  deskripsi: string;      // Temanmu pakai 'deskripsi', punyamu 'deskripsi_singkat'.

  // --- FILE & DOKUMEN ---
  berkas_pengajuan_path: string | null; // Temanmu pakai ini. Punyamu 'dokumen_pengajuan_path'.

  // --- WAKTU ---
  periode_mulai: string | null;
  periode_selesai: string | null;

  // --- STATUS ---
  status_proses: string; 
  status_validasi: StatusValidasi;
  keterangan_validasi: string | null;
  
  created_at: string;
  tanggal_validasi: string | null;

  // --- DATA RELASIONAL (PRELOAD) ---
  user_opd: UserOPD;
  jenis_pelayanan: JenisPelayanan;
  validator_pemda: UserPemda | null;
  opd: OPD; // Tambahan relasi OPD
}