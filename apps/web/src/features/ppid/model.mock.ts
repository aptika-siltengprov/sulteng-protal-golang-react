import type { NoWrongDoorCategory, PpidClassification, PpidDocument, ServiceTicket } from './model';

export const PPID_CLASSIFICATIONS: readonly PpidClassification[] = [
	'Semua Dokumen',
	'Informasi Berkala',
	'Informasi Setiap Saat',
	'Informasi Serta-Merta',
	'Informasi Dikecualikan'
] as const;

export const PPID_DOCUMENTS: PpidDocument[] = [
	{
		id: 'ppid-apbd-2026',
		code: 'PPID-2026-001',
		title: 'Ringkasan APBD & Laporan Realisasi Anggaran (LRA) Triwulan III 2026',
		classification: 'Informasi Berkala',
		year: '2026',
		unit: 'Badan Pengelola Keuangan & Aset Daerah',
		fileSize: 'PDF · 4,2 MB',
		summary:
			'Memuat rincian postur pendapatan daerah, alokasi belanja per urusan pemerintahan, pembiayaan daerah, serta capaian serapan hingga September 2026.',
		legalBasis: 'UU No. 14 Tahun 2008 Pasal 9 tentang Keterbukaan Informasi Publik'
	},
	{
		id: 'ppid-lkpd-bpk',
		code: 'PPID-2026-004',
		title: 'Laporan Keuangan Pemerintah Daerah (LKPD) Audited BPK RI',
		classification: 'Informasi Berkala',
		year: '2025',
		unit: 'Inspektorat & BPKAD Provinsi',
		fileSize: 'PDF · 8,6 MB',
		summary:
			'Neraca daerah, laporan operasional, laporan arus kas, catatan atas laporan keuangan, beserta opini Wajar Tanpa Pengecualian (WTP) dari BPK RI.',
		legalBasis: 'Peraturan Komisi Informasi No. 1 Tahun 2021'
	},
	{
		id: 'ppid-sop-perizinan',
		code: 'PPID-2026-011',
		title: 'Standar Pelayanan Publik (SPP) & Maklumat Layanan Terpadu OSS',
		classification: 'Informasi Setiap Saat',
		year: '2026',
		unit: 'DPMPTSP Provinsi',
		fileSize: 'PDF · 1,8 MB',
		summary:
			'Daftar lengkap syarat, alur mekanisme, jangka waktu penyelesaian (SLA), dan jaminan layanan bebas biaya (Rp 0) untuk 142 layanan perizinan.',
		legalBasis: 'UU No. 25 Tahun 2009 tentang Pelayanan Publik'
	},
	{
		id: 'ppid-raperda-umkm',
		code: 'PPID-2026-019',
		title: 'Naskah Akademik & Draf Raperda Tata Kelola Pemasaran UMKM',
		classification: 'Informasi Setiap Saat',
		year: '2026',
		unit: 'Biro Hukum & Diskop UKM',
		fileSize: 'PDF · 2,9 MB',
		summary:
			'Dokumen konsultasi publik terbuka bagi masyarakat, pelaku koperasi, dan akademisi untuk menyampaikan masukan pasal regulasi daerah.',
		legalBasis: 'UU No. 13 Tahun 2022 tentang Pembentukan Peraturan Perundang-undangan'
	},
	{
		id: 'ppid-siaga-cuaca',
		code: 'PPID-2026-023',
		title: 'Prosedur Peringatan Dini Banjir Sungai Palu–Gumbasa & Jalur Evakuasi',
		classification: 'Informasi Serta-Merta',
		year: '2026',
		unit: 'BPBD Provinsi Sulawesi Tengah',
		fileSize: 'PDF · 3,1 MB',
		summary:
			'Peta titik kumpul darurat, nomor posko siaga 24 jam, dan protokol tanggap cepat untuk mengantisipasi banjir Sungai Palu, Gumbasa, dan longsor Koridor Kebun Kopi.',
		legalBasis: 'UU No. 14 Tahun 2008 Pasal 10 tentang Informasi Serta-Merta'
	},
	{
		id: 'ppid-daftar-dikecualikan',
		code: 'PPID-2026-027',
		title: 'Penetapan Uji Konsekuensi Daftar Informasi yang Dikecualikan 2026',
		classification: 'Informasi Dikecualikan',
		year: '2026',
		unit: 'PPID Utama Provinsi Sulawesi Tengah',
		fileSize: 'PDF · 1,1 MB',
		summary:
			'Keputusan resmi mengenai rincian data pribadi penduduk (NIK/rekam medis) dan spesifikasi keamanan jaringan CSIRT yang dilindungi kerahasiaannya.',
		legalBasis: 'UU No. 14 Tahun 2008 Pasal 17 & UU No. 27 Tahun 2022 tentang PDP'
	}
];

export const SEED_TICKETS: ServiceTicket[] = [
	{
		code: 'REG-2026-0841',
		applicantName: 'Rahmawati Suryani',
		requestType: 'Permohonan Informasi PPID',
		submittedAt: '21 Des 2026 · 10:14 WITA',
		status: 'Diproses Unit Teknis (Hari ke-3 dari 10)',
		unit: 'PPID Pelaksana · BPKAD Prov. Sulawesi Tengah',
		note: 'Dokumen rincian realisasi hibah koperasi tahun anggaran 2026 sedang dalam tahap verifikasi akhir sebelum dikirim ke email pemohon.'
	},
	{
		code: 'REG-2026-0819',
		applicantName: 'Hendro Prasetyo',
		requestType: 'Pengaduan Layanan Publik (SP4N)',
		submittedAt: '18 Des 2026 · 14:40 WITA',
		status: 'Selesai Ditindaklanjuti',
		unit: 'Dinas Bina Marga & Penataan Ruang Sulteng',
		note: 'Perbaikan lampu penerangan jalan dan drainase di Ruas Koridor Kebun Kopi KM 14 telah selesai dilaksanakan pada 20 Des 2026.'
	},
	{
		code: 'REG-2026-0792',
		applicantName: 'Koperasi Harapan Maju',
		requestType: 'Konsultasi Perizinan & UMKM',
		submittedAt: '15 Des 2026 · 09:05 WITA',
		status: 'Terverifikasi · Siap Unduh Sertifikat',
		unit: 'Dinas Koperasi & UKM Prov. Sulawesi Tengah',
		note: 'Rekomendasi percepatan KUR elektronik telah diterbitkan dan disinkronkan dengan bank penyalur.'
	}
];

// --- PROFIL PEMERINTAH DATA ---

export const NO_WRONG_DOOR_CATEGORIES: readonly NoWrongDoorCategory[] = [
	{
		id: 'jalan-drainase',
		label: 'Jalan Rusak, Jembatan & Drainase Lintas Wilayah',
		routedUnit: 'Dinas Pekerjaan Umum & Tata Ruang Provinsi',
		jurisdictionNote:
			'Otomatis diteruskan ke Bidang Bina Marga Provinsi atau Dinas PU Kab/Kota jika jalan lokal.',
		slaLabel: 'Verifikasi 3 Hari · Target Tuntas Maks. 60 Hari Kerja',
		officerName: 'Ir. H. Syarifuddin, M.T. (Pejabat Penghubung SP4N PUPR)',
		officerAddress: 'Jl. Prof. Moh. Yamin No. 33, Loket Pengaduan Lt. 1'
	},
	{
		id: 'pungli-maladmin',
		label: 'Pungutan Liar, Penolakan Layanan & Maladministrasi',
		routedUnit: 'Inspektorat Daerah Provinsi & Unit Saber Pungli',
		jurisdictionNote:
			'Identitas pelapor dilindungi secara baku; eskalasi otomatis ke Ombudsman RI jika > 60 hari.',
		slaLabel: 'Disposisi 1×24 Jam · Audit Khusus Inspektorat',
		officerName: 'Dra. Mulyani Rahman, CGCAE (Irban Khusus Pengaduan)',
		officerAddress: 'Jl. Sam Ratulangi No. 48, Ruang Pengaduan Rahasia'
	},
	{
		id: 'kesehatan-sekolah',
		label: 'Antrean RSUD Rujukan, Jamkesda & PPDB SMA/SMK',
		routedUnit: 'Dinas Kesehatan & Dinas Pendidikan Provinsi',
		jurisdictionNote:
			'Mencakup RSUD Kelas B Provinsi, SMA/SMK Negeri, serta koordinasi BPJS & DTKS.',
		slaLabel: 'Respon Awal 1×24 Jam · Penyelesaian Maks. 10 Hari Kerja',
		officerName: 'dr. Fadilah Anwar, M.Kes. (Koordinator Pengaduan Layanan Dasar)',
		officerAddress: 'Jl. Setia Budi No. 9, Meja Layanan Publik Terpadu'
	},
	{
		id: 'pajak-izin',
		label: 'Kendala Pajak Kendaraan (Samsat) & Perizinan OSS',
		routedUnit: 'Bapenda & DPMPTSP Provinsi',
		jurisdictionNote:
			'Penanganan kendala e-Samsat, blokir kendaraan, dan sinkronisasi NIB OSS RBA.',
		slaLabel: 'Disposisi Maks. 2 Hari Kerja · Tanpa Biaya',
		officerName: 'Rizky Pratama, S.STP. (Koordinator Helpdesk MPP)',
		officerAddress: 'Mal Pelayanan Publik Kota Palu, Jl. Prof. Moh. Yamin No. 18'
	},
	{
		id: 'banjir-bencana',
		label: 'Banjir Sungai Palu–Gumbasa, Longsor & Darurat Lapangan',
		routedUnit: 'BPBD Provinsi Sulawesi Tengah (Posko Siaga 24 Jam)',
		jurisdictionNote:
			'Terhubung langsung ke Call Center 112, Basarnas 115, dan tim reaksi cepat 13 kabupaten/kota.',
		slaLabel: 'Respon Darurat Segera (< 2 Jam)',
		officerName: 'Andi Irwan, S.Sos. (Komandan Pusdalops PB Sulteng)',
		officerAddress: 'Jl. Soekarno-Hatta KM 5 Palu, Pusdalops 24 Jam'
	}
] as const;
