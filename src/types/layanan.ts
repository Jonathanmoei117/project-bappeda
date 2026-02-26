/**
 * Role Pengguna sesuai dengan konstanta di Backend Golang
 */
export type UserRole = 
  | "superadminpemda" 
  | "pemda"           
  | "superadminopd" 
  | "opd";

export type StatusValidasi = "Menunggu Validasi" | "Disetujui" | "Ditolak";

// ==============================================================================
// 1. MASTER DATA
// ==============================================================================

export interface OPD {
  id_opd: number;
  kode_opd: string;
  nama_opd: string;
  singkatan: string;
  alamat_opd: string;
  email: string;
  telepon: string;
  
  // [GABUNGAN] 
  website?: string;      // Dari Teman
  stempel_url?: string;  // Punya Abang (Backend support)
  kop_surat_url?: string;// Punya Abang (Backend support)
  
  created_at: string;
}

export interface UserPemda {
  id_user_pemda: number;
  nama: string;
  nip: string;
  role: UserRole;
  jabatan: string;
  created_at: string;
}

export interface UserOPD {
  id_user_opd: number;
  id_opd: number;
  nama: string;
  nip: string;
  role: UserRole;
  jabatan: string;
  created_at: string;
  
  // Relasi
  opd?: OPD;
}

// [PENTING] Interface Pegawai (KHUSUS PUNYA ABANG)
// Tetap dipertahankan karena menu "Data Kepegawaian" Abang pakai ini.
export interface Pegawai {
  id_user_opd: number; 
  id_opd: number;
  nama: string;        
  nip: string;         
  jabatan: string;     
  role?: string;
  created_at?: string;
}

export interface JenisPelayanan {
  id_jenis_pelayanan: number;
  id_opd: number;
  id_validator_pemda?: number;

  nama_standar: string;
  dasar_hukum: string;
  persyaratan: string;
  sistem_mekanisme_prosedur_path: string;
  gambar_alur_path?: string; // Tambahan (ada di backend)
  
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

  // Update: Support string juga agar fleksibel
  status_validasi: StatusValidasi | string;
  keterangan_validasi?: string;
  tanggal_validasi?: string;
  created_at: string;

  // Relasi
  opd?: OPD;
  validator_pemda?: UserPemda;
}

export interface Penilaian {
  id_penilaian: number; 
  id_opd: number;
  id_jenis_pelayanan: number;
  
  nama_pengisi: string;
  rating: number;
  saran: string;
  masukan: string;
  created_at: string;

  // Relasi
  opd?: OPD; 
  jenis_pelayanan?: JenisPelayanan;
}

// ==============================================================================
// 2. DATA TRANSAKSI & PEMOHON
// ==============================================================================

export interface FormPemohon {
  id_form_pemohon: number; 
  id_user_opd_input: number;
  id_opd: number;
  id_jenis_pelayanan: number; // Tambahan field
  
  nama_lengkap: string;
  nomor_hp: string;
  email: string;
  alamat: string;
  judul: string;
  deskripsi: string;
  dokumen_path: string; // Backend pakai 'dokumen_path'
  status_validasi: string;
  created_at: string;

  // Relasi
  user_opd_input?: UserOPD;
  opd?: OPD;
  jenis_pelayanan_detail?: JenisPelayanan;
}

// [UPDATE BESAR] Mengikuti struktur teman (FormPengajuan Lengkap)
export interface FormPengajuan {
  status_proses?: string;
  tipe_layanan: string;
  id_form_pengajuan: number;
  
  // --- Kategori & Lingkup ---
  kategori_lingkup: 'INTERNAL' | 'EKSTERNAL' | string; 
  asal_bidang: string | null;

  // --- ID Relasi Utama ---
  id_opd: number;
  id_jenis_pelayanan: number;

  // --- Relasi 1: Pemohon (Yang mengajukan) ---
  id_user_opd: number | null;

  // --- Relasi 2: Validator (Orang OPD yang memvalidasi) ---
  id_validator_opd: number | null;

  // --- Data Tambahan Validasi ---
  keterangan_validasi?: string;
  tanggal_validasi: string | null;

  // --- Data Pemohon Manual ---
  nama_pemohon: string;
  nip_pemohon: string;
  nomor_hp_pemohon: string;
  email_pemohon: string;
  instansi_pemohon?: string; // Tambahan

  // --- Detail Pengajuan ---
  judul_pengajuan: string;
  deskripsi_singkat: string;
  dokumen_pengajuan_path: string;
  is_agreed: boolean;

  // --- Periode ---
  periode_mulai: string | null;   
  periode_selesai: string | null; 

  // --- Status & Waktu ---
  status_validasi: StatusValidasi | string; 
  created_at: string;

  // --- Nested Objects (Relasi untuk ditampilkan di UI) ---
  opd?: OPD;
  jenis_pelayanan?: JenisPelayanan;
  user_opd?: UserOPD | null;       
  validator_opd?: UserOPD | null;  
}

// ==============================================================================
// 3. DASHBOARD & HELPERS (KHUSUS PUNYA ABANG)
// Tetap dipertahankan agar dashboard tidak error
// ==============================================================================

export interface DashboardStats {
  // 1. Standar Layanan
  layananMenunggu: number;
  layananDitolak: number;
  layananDisetujui: number;

  // 2. Surat Masuk (Antar OPD)
  suratMenunggu: number;
  suratDitolak: number;
  suratDisetujui: number;

  // 3. Layanan Masyarakat (Publik)
  masyarakatMenunggu: number;
  masyarakatDitolak: number;
  masyarakatDisetujui: number;
}

// Wrapper Response API Umum
export interface ApiResponse<T> {
  data: T[];
}