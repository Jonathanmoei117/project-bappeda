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
  website: string;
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

export interface JenisPelayanan {
  id_jenis_pelayanan: number;
  id_opd: number;
  id_validator_pemda?: number;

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
  opd?: OPD; 
  jenis_pelayanan?: JenisPelayanan;
  nama_pengisi: string;
  rating: number;
  saran: string;
  masukan: string;
  created_at: string;
}

export interface FormPemohon {
  id_form_pemohon: number;
  id_user_opd_input: number;
  id_opd: number;
  
  nama_lengkap: string;
  nomor_hp: string;
  email: string;
  alamat: string;
  judul: string;
  deskripsi: string;
  dokumen_path: string; // Di Backend menggunakan 'dokumen_path'
  status_validasi: string;
  created_at: string;

  // Relasi
  user_opd_input?: UserOPD;
  opd?: OPD;
}


export interface FormPengajuan {
  id_form_pengajuan: number;
  // --- Kategori & Lingkup ---
  kategori_lingkup: 'INTERNAL' | 'EKSTERNAL' | string;
  asal_bidang: string | null;

  // --- ID Relasi Utama ---
  id_opd: number;
  id_jenis_pelayanan: number;

  // --- Relasi 1: Pemohon (Yang mengajukan) ---
  id_user_opd: number | null;

  // --- Relasi 2: Validator (BARU - Orang OPD yang memvalidasi) ---
  id_validator_opd: number | null;

  // --- Data Tambahan Validasi (BARU) ---
  keterangan_validasi?: string;
  tanggal_validasi: string | null;

  // --- Data Pemohon Manual ---
  nama_pemohon: string;
  nip_pemohon: string;
  nomor_hp_pemohon: string;
  email_pemohon: string;

  // --- Detail Pengajuan ---
  judul_pengajuan: string;
  deskripsi_singkat: string;
  dokumen_pengajuan_path: string;
  is_agreed: boolean;

  // --- Periode ---
  periode_mulai: string | null;   // Format ISO String (Date)
  periode_selesai: string | null; // Format ISO String (Date)

  // --- Status & Waktu ---
  status_validasi: StatusValidasi | string;
  created_at: string;

  // --- Nested Objects (Relasi untuk ditampilkan di UI) ---
  opd?: OPD;
  jenis_pelayanan?: JenisPelayanan;
  user_opd?: UserOPD | null;       // Object User Pemohon
  validator_opd?: UserOPD | null;  // Object User Validator (BARU)
}