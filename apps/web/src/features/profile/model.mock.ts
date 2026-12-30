import { GOV_IMAGES } from '@/components/portal';
import type {
	HistoryMilestone,
	LeaderProfile,
	OfflineServiceCounter,
	OpdAgency,
	OpdCluster
} from './model';

export const VISION_MISSION = {
	period: 'RPJMD 2025 – 2030 · Sulawesi Tengah BERANI',
	vision:
		'Terwujudnya Sulawesi Tengah yang Lebih Maju, Sejahtera, Berdaya Saing, dan Berkelanjutan Berlandaskan Pelayanan Publik Terbuka.',
	missions: [
		{
			index: '01',
			title: 'BERANI Cerdas & BERANI Sehat bagi Seluruh Warga',
			description:
				'Memperluas akses pendidikan SMA/SMK/SLB gratis, beasiswa mahasiswa daerah, serta layanan kesehatan merata berpusat di RSUD Undata Palu.'
		},
		{
			index: '02',
			title: 'BERANI Lancar: Infrastruktur Jalan, Irigasi & Konektivitas Pulau',
			description:
				'Mempercepat preservasi jalan provinsi, Koridor Kebun Kopi, irigasi Lembah Palu–Gumbasa, serta akses pelabuhan rakyat Banggai & Togean.'
		},
		{
			index: '03',
			title: 'BERANI Makmur: Hilirisasi Pangan, Kakao, Kopi & UMKM',
			description:
				'Mendorong nilai tambah komoditas unggulan Sulawesi Tengah, stabilisasi 26 pasar rakyat, dan pembiayaan KUR elektronik bagi koperasi & UMKM.'
		},
		{
			index: '04',
			title: 'BERANI Berintegritas: Birokrasi Terbuka, Digital & Bebas Pungli',
			description:
				'Menyatukan 49 OPD Provinsi dan rujukan 13 Kabupaten/Kota dalam standar pelayanan transparan, APBD terbuka, serta pengaduan LaporSulteng.'
		}
	]
} as const;

export const PROFILE_LEADERS: LeaderProfile[] = [
	{
		id: 'gubernur',
		role: 'Gubernur Provinsi Sulawesi Tengah',
		name: 'Dr. H. Anwar Hafid, M.Si.',
		term: 'Masa Jabatan 2025 – 2030',
		portrait: GOV_IMAGES.profileGovernor,
		portraitAlt: 'Potret resmi Gubernur Provinsi Sulawesi Tengah di gedung pemerintahan',
		education: 'Doktor Ilmu Pemerintahan · Institut Pemerintahan Dalam Negeri (IPDN)',
		previousRole: 'Anggota DPR RI (2019–2024) & Bupati Morowali Dua Periode (2007–2018)',
		statement:
			'Kepercayaan masyarakat lahir dari layanan publik yang pasti waktunya dan anggaran yang terbuka rinciannya. Portal sultengprov.go.id menjadi ruang kerja terbuka bagi seluruh warga di 13 kabupaten dan kota Sulawesi Tengah.'
	},
	{
		id: 'wakil-gubernur',
		role: 'Wakil Gubernur Provinsi Sulawesi Tengah',
		name: 'dr. Reny A. Lamadjido, Sp.PK., M.Kes.',
		term: 'Masa Jabatan 2025 – 2030',
		portrait: GOV_IMAGES.profileViceGovernor,
		portraitAlt:
			'Potret resmi Wakil Gubernur Provinsi Sulawesi Tengah di atrium kantor pemerintahan',
		education: 'Dokter Spesialis Patologi Klinik & Magister Kesehatan · Universitas Hasanuddin',
		previousRole: 'Wakil Wali Kota Palu (2021–2025) & Direktur RSUD Undata Palu',
		statement:
			'Pelayanan kesehatan, pendidikan, dan pemberdayaan ekonomi rakyat harus hadir nyata tanpa berbelit-belit. Setiap warga berhak mendapatkan akses informasi dan bantuan tatap muka maupun digital yang setara.'
	}
];

export const REGIONAL_STATS = [
	{
		label: 'Wilayah Administrasi',
		value: '13 Kab/Kota',
		detail: '175 Kecamatan · 2.017 Desa/Kelurahan'
	},
	{ label: 'Luas Wilayah Daratan', value: '61.841 km²', detail: 'Ibu Kota: Kota Palu · Zona WITA' },
	{ label: 'Jumlah Penduduk', value: '3,12 Juta', detail: 'Proyeksi BPS Sulawesi Tengah 2026' },
	{ label: 'Perangkat Daerah', value: '49 OPD · WTP', detail: '11× Opini WTP BPK RI · 3 MPP Aktif' }
] as const;

export const OPD_CLUSTERS: readonly OpdCluster[] = [
	'Semua Unit',
	'Sekretariat & Pengawasan',
	'Pelayanan Dasar',
	'Ekonomi & Infrastruktur'
] as const;

export const OPD_DIRECTORY: OpdAgency[] = [
	{
		id: 'setda',
		code: 'OPD-01',
		name: 'Sekretariat Daerah Provinsi Sulawesi Tengah',
		cluster: 'Sekretariat & Pengawasan',
		headName: 'Dra. Novalina, M.M. (Sekretaris Daerah)',
		address: 'Jl. Dr. Sam Ratulangi No. 101, Besusu Barat, Palu',
		phone: '(0451) 421111',
		serviceCount: 18,
		mandate:
			'Koordinasi perumusan kebijakan daerah, tata pemerintahan, hukum (JDIH), dan pembinaan 49 perangkat daerah.'
	},
	{
		id: 'inspektorat',
		code: 'OPD-02',
		name: 'Inspektorat Daerah Provinsi Sulawesi Tengah',
		cluster: 'Sekretariat & Pengawasan',
		headName: 'Ir. Bambang Wicaksono, CGCAE',
		address: 'Jl. Sam Ratulangi No. 48, Palu',
		phone: '(0451) 422019',
		serviceCount: 9,
		mandate:
			'Pengawasan penyelenggaraan pemerintahan daerah, audit internal, serta tindak lanjut pengaduan LaporSulteng (SP4N-LAPOR!).'
	},
	{
		id: 'diskominfo',
		code: 'OPD-03',
		name: 'Dinas Komunikasi, Informatika, Persandian & Statistik',
		cluster: 'Sekretariat & Pengawasan',
		headName: 'Sudaryano Lamangkona, S.Sos., M.Si.',
		address: 'Jl. R.A. Kartini No. 106, Palu',
		phone: '(0451) 428810',
		serviceCount: 24,
		mandate:
			'Pengelolaan SPBE, PPID Utama sultengprov.go.id, Satu Data Sulawesi Tengah, CSIRT, dan dokumentasi publik.'
	},
	{
		id: 'dpmptsp',
		code: 'OPD-04',
		name: 'Dinas Penanaman Modal & PTSP Prov. Sulawesi Tengah',
		cluster: 'Ekonomi & Infrastruktur',
		headName: 'Moh. Rifani Pakamundi, S.Sos., M.Si.',
		address: 'Jl. Pramuka No. 23 & MPP Kota Palu',
		phone: '(0451) 424490',
		serviceCount: 38,
		mandate:
			'Penyelenggaraan perizinan berusaha OSS RBA, layanan non-perizinan terpadu, dan koordinasi MPP se-Sulawesi Tengah.'
	},
	{
		id: 'diskop-ukm',
		code: 'OPD-05',
		name: 'Dinas Koperasi, Usaha Kecil & Menengah',
		cluster: 'Ekonomi & Infrastruktur',
		headName: 'Sisliandy Ponulele, S.STP., M.Si.',
		address: 'Jl. Prof. Moh. Yamin No. 32, Palu',
		phone: '(0451) 481204',
		serviceCount: 16,
		mandate:
			'Pembinaan koperasi modern, inkubasi usaha mikro, verifikasi KUR elektronik, sertifikasi halal, dan kurasi produk UMKM.'
	},
	{
		id: 'dinas-pupr',
		code: 'OPD-06',
		name: 'Dinas Bina Marga & Penataan Ruang · Dinas CIKASDA',
		cluster: 'Ekonomi & Infrastruktur',
		headName: 'Ir. Faidul Keteng, S.T., M.Si.',
		address: 'Jl. Prof. Moh. Yamin No. 33, Palu',
		phone: '(0451) 482311',
		serviceCount: 14,
		mandate:
			'Preservasi jalan provinsi (Koridor Kebun Kopi), jembatan, irigasi Gumbasa–Palu, air baku, dan penataan ruang wilayah.'
	},
	{
		id: 'disdukcapil',
		code: 'OPD-07',
		name: 'Badan Pendapatan Daerah (Bapenda) & Dukcapil Terpadu',
		cluster: 'Pelayanan Dasar',
		headName: 'Drs. Rifki Anata Mustaqim, M.Si.',
		address: 'Jl. Prof. Moh. Yamin No. 12, Palu',
		phone: '(0451) 423901',
		serviceCount: 12,
		mandate:
			'Pengelolaan e-Samsat 13 UPT Kabupaten/Kota, PKB/BBNKB, serta integrasi data kependudukan dan IKD bersama 13 Kab/Kota.'
	},
	{
		id: 'dinkes-pendidikan',
		code: 'OPD-08',
		name: 'Dinas Pendidikan, Dinas Kesehatan & RSUD Undata Palu',
		cluster: 'Pelayanan Dasar',
		headName: 'dr. I Komang Adi Sujendra, Sp.PD',
		address: 'Jl. Setia Budi No. 9 & Jl. RE Martadinata (RSUD Undata), Palu',
		phone: '(0451) 421982',
		serviceCount: 15,
		mandate:
			'Pengelolaan RSUD Undata & RSUD Madani, program BERANI Sehat, SPMB SMA/SMK/SLB Negeri, serta Beasiswa BERANI Cerdas.'
	}
];

export const HISTORY_MILESTONES: HistoryMilestone[] = [
	{
		year: '1964',
		title: 'Pembentukan Daerah Otonom Provinsi',
		summary:
			'Penetapan resmi tata pemerintahan provinsi beserta perangkat daerah pertama untuk mempercepat pemerataan pembangunan wilayah pesisir dan pedalaman.'
	},
	{
		year: '2014',
		title: 'Transformasi Layanan Terpadu Satu Pintu',
		summary:
			'Konsolidasi perizinan daerah ke dalam satu sistem terpadu dan penetapan standar pelayanan publik bebas pungutan.'
	},
	{
		year: '2022',
		title: 'Integrasi Satu Data & PPID Utama',
		summary:
			'Peluncuran repositori terbuka APBD, JDIH Hukum Daerah, dan kanal layanan informasi publik sesuai UU No. 14 Tahun 2008.'
	},
	{
		year: '2026',
		title: 'Mal Pelayanan Publik Digital 13 Kab/Kota',
		summary:
			'Penyatuan 142 layanan SPBE, katalog UMKM terverifikasi NIB, serta pelacakan tiket permohonan warga secara waktu nyata.'
	}
];

// --- MEDIA & KEGIATAN (VIDEO & FOTO) DATA ---

export const OFFLINE_SERVICE_COUNTERS: OfflineServiceCounter[] = [
	{
		id: 'mpp-pusat',
		name: 'Mal Pelayanan Publik (MPP) Kota Palu',
		region: 'Ibu Kota Provinsi · Kota Palu',
		address: 'Jl. Balai Kota Timur & Kompleks Kantor Gubernur Jl. Dr. Sam Ratulangi No. 101, Palu',
		hours: 'Senin–Kamis 08:00–16:00 · Jumat 08:00–16:30 WITA',
		phone: '(0451) 421111 · Darurat 112',
		assistedDigital:
			'Tersedia 28 loket terpadu & Loket Pendampingan Digital bagi lansia, warga tanpa ponsel, dan penyandang disabilitas.',
		services: 'e-Samsat, OSS RBA, IKD Dukcapil, PPID Utama, LaporSulteng, Konsultasi KUR'
	},
	{
		id: 'samsat-utara',
		name: 'Mal Pelayanan Publik (MPP) Kabupaten Banggai',
		region: 'Wilayah Timur · Luwuk, Kab. Banggai',
		address: 'Jl. Ahmad Yani, Luwuk, Kabupaten Banggai',
		hours: 'Senin–Jumat 08:00–15:30 · Sabtu 08:00–12:00 WITA',
		phone: '(0461) 21108',
		assistedDigital:
			'Loket cetak formulir, gerai Samsat Keliling, dan pendampingan perizinan kelautan & UMKM.',
		services: 'Pajak Kendaraan Bermotor, BBNKB, OSS RBA, Pengaduan LaporSulteng'
	},
	{
		id: 'balai-vokasi-timur',
		name: 'Mal Pelayanan Publik (MPP) & UPT BLK Kabupaten Poso',
		region: 'Wilayah Tengah · Kab. Poso & Parigi Moutong',
		address: 'Jl. Pulau Sumatera, Kabupaten Poso',
		hours: 'Senin–Jumat 08:00–16:00 WITA',
		phone: '(0452) 21490',
		assistedDigital:
			'Komputer publik gratis dan petugas pendamping pendaftaran kerja, BLK, dan SPMB SMA/SMK.',
		services:
			'Kartu Pencari Kerja AK-1, Pelatihan Vokasi Gratis, Bantuan Verifikasi SPMB & Beasiswa BERANI Cerdas'
	}
];

export const UU_PDP_RIGHTS = [
	{
		index: '01',
		title: 'Kejelasan Tujuan & Dasar Pengumpulan Data',
		detail:
			'Setiap formulir wajib menjelaskan untuk apa nama, email, atau nomor telepon Anda digunakan dan siapa unit penanggung jawabnya.'
	},
	{
		index: '02',
		title: 'Hak Memperbaiki & Memutakhirkan Data',
		detail:
			'Warga berhak meminta koreksi atas kesalahan penulisan atau ketidakakuratan data pribadi yang tersimpan di layanan provinsi.'
	},
	{
		index: '03',
		title: 'Hak Mendapatkan Akses & Salinan Data',
		detail:
			'Anda dapat meminta riwayat permohonan PPID atau pengaduan yang tercatat atas nama Anda melalui nomor tiket resmi.'
	},
	{
		index: '04',
		title: 'Hak Penghapusan & Penarikan Persetujuan',
		detail:
			'Anda berhak menarik persetujuan pemrosesan atau meminta penghapusan data setelah masa retensi layanan berakhir.'
	},
	{
		index: '05',
		title: 'Minimisasi Data & Hak Menjelajah Tanpa Login',
		detail:
			'Seluruh panduan layanan, tarif, syarat, APBD, JDIH, dan daftar informasi publik dapat dibaca penuh tanpa membuat akun.'
	},
	{
		index: '06',
		title: 'Hak Menolak Keputusan Otomatis & Upaya Hukum',
		detail:
			'Tidak ada keputusan penolakan layanan yang diambil semata-mata oleh mesin tanpa ruang keberatan kepada petugas manusia.'
	}
] as const;

export const ACCESSIBILITY_COMMITMENT = {
	standard:
		'WCAG 2.2 Level AA · UU No. 8 Tahun 2016 (Penyandang Disabilitas) & PP No. 42 Tahun 2020',
	features: [
		'Tautan "Langsung ke Konten Utama" (Skip-to-Content) dan navigasi penuh dengan papan ketik (Tab / Enter / Escape).',
		'Seluruh syarat layanan, tarif, prosedur, dan ringkasan regulasi ditulis langsung dalam HTML terbaca layar (bukan PDF hasil pindai).',
		'Kontras warna teks >= 4.5:1, penanda fokus terlihat jelas, dan kendali ukuran huruf (Normal / Besar) yang mendukung perbesaran hingga 400%.',
		'Jalur layanan luring (Call Center 112, telepon kantor, dan loket pendampingan MPP Palu, Banggai & Poso) tersedia bagi warga tanpa internet.'
	],
	alternativeFormatContact:
		'Membutuhkan dokumen dalam format suara, huruf besar, atau pendampingan? Hubungi PPID Utama Sulawesi Tengah di (0451) 421111 atau ppid@sultengprov.go.id.'
} as const;
