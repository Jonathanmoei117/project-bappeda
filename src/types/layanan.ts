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
  stempel_url: string;
  kop_surat_url: string;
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

  status_validasi: StatusValidasi;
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


/**
 * Master Data Pemohon (NIK dihapus sesuai model Go)
 */
export interface FormPemohon {
  id: number; // Backend menggunakan 'id'
  id_user_opd_input: number;
  id_opd: number;
  
  nama_lengkap: string;
  nomor_hp: string;
  email: string;
  alamat: string;
  judul: string;
  deskripsi: string;
  
  // Di backend menggunakan json tag "dokumen"
  dokumen: string; 
  
  // Properti yang menyebabkan error tadi
  status_validasi: string; 
  
  created_at: string;

  // Relasi
  user_opd_input?: UserOPD;
  opd?: OPD;
}

/**
 * Transaksi Pengajuan (Disederhanakan: NIP Pemohon, Tanpa Alamat)
 */
export interface FormPengajuan {
  id_form_pengajuan: number;
  id_opd: number;
  id_jenis_pelayanan: number;
  id_user_opd: number;
  nama_pemohon_lengkap: string;
  instansi_pemohon: string;
  nomor_hp_pemohon: string;
  email_pemohon: string;
  judul_pengajuan: string;
  deskripsi_singkat: string;
  dokumen_pengajuan_path: string | null;
  status_proses: string;
  
  // --- TAMBAHKAN DUA BARIS INI ---
  catatan?: string;             //
  keterangan_validasi?: string; //
  
  updated_at?: string;
  created_at: string;

  // Relasi
  opd?: OPD;
  jenis_pelayanan?: JenisPelayanan;
  user_opd?: UserOPD;
}