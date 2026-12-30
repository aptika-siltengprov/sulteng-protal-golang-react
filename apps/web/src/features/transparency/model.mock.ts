import { GOV_IMAGES } from '@/components/portal';
import type {
	ApbdSector,
	AuditedFinancialReport,
	JdihRegulation,
	LpseTender,
	OpenDataset,
	UmkmCategory,
	UmkmProduct
} from './model';

export const APBD_SECTORS: ApbdSector[] = [
	{
		id: 'infrastruktur',
		code: 'SEKTOR 01',
		title: 'Infrastruktur & Konektivitas Wilayah (Jalan, Irigasi & Air)',
		allocatedBillion: 1680,
		realizedBillion: 1480,
		summary:
			'Preservasi ruas jalan provinsi termasuk Koridor Kebun Kopi, rehabilitasi jaringan irigasi Gumbasa–Palu, drainase pengendali banjir, serta pelabuhan penyeberangan pulau.',
		auditNote: 'Opini BPK RI: Wajar Tanpa Pengecualian (WTP) 11 Tahun Berturut-turut',
		documentRef: 'DPA-BMPR-CIKASDA-2026/01 · Realisasi 88,1%',
		subPrograms: [
			{
				name: 'Preservasi Jalan Provinsi & Koridor Kebun Kopi',
				allocatedT: 'Rp 840 M',
				realizedT: 'Rp 748 M',
				percent: 89.0
			},
			{
				name: 'Irigasi Gumbasa & Pengendalian Sungai Palu',
				allocatedT: 'Rp 510 M',
				realizedT: 'Rp 446 M',
				percent: 87.5
			},
			{
				name: 'Transportasi Trans Palu & Pelabuhan Rakyat',
				allocatedT: 'Rp 330 M',
				realizedT: 'Rp 286 M',
				percent: 86.7
			}
		]
	},
	{
		id: 'pendidikan-kesehatan',
		code: 'SEKTOR 02',
		title: 'Pendidikan (SMA/SMK/Beasiswa) & Kesehatan (RSUD Undata)',
		allocatedBillion: 2510,
		realizedBillion: 2280,
		summary:
			'Pemenuhan alokasi wajib pendidikan SMA/SMK/SLB Negeri, Beasiswa BERANI Cerdas, penguatan peralatan medis RSUD Undata Palu, dan layanan BERANI Sehat di 13 Kab/Kota.',
		auditNote: 'Realisasi BOSDA, BERANI Cerdas & BERANI Sehat tersebar di 13 Kabupaten/Kota',
		documentRef: 'DPA-DIK-KES-2026/02 · Realisasi 90,8%',
		subPrograms: [
			{
				name: 'Operasional & Revitalisasi SMA/SMK/SLB Negeri',
				allocatedT: 'Rp 1.240 M',
				realizedT: 'Rp 1.132 M',
				percent: 91.3
			},
			{
				name: 'RSUD Undata Palu, RSUD Madani & BERANI Sehat',
				allocatedT: 'Rp 890 M',
				realizedT: 'Rp 806 M',
				percent: 90.6
			},
			{
				name: 'Beasiswa BERANI Cerdas & Penanganan Stunting',
				allocatedT: 'Rp 380 M',
				realizedT: 'Rp 342 M',
				percent: 90.0
			}
		]
	},
	{
		id: 'ekonomi-umkm',
		code: 'SEKTOR 03',
		title: 'Ekonomi Kerakyatan, Pangan, Pertanian & UMKM',
		allocatedBillion: 940,
		realizedBillion: 835,
		summary:
			'Stabilisasi harga pangan 26 pasar rakyat, hilirisasi kakao Parigi–Poso, kopi Napu, rumput laut Banggai, perikanan pesisir, serta fasilitasi NIB & KUR UMKM.',
		auditNote: 'Total pagu APBD 2026 Rp 5.840 M · Realisasi keseluruhan Rp 5.240 M (89,7%)',
		documentRef: 'DPA-KUKM-DTPH-2026/03 · Realisasi 88,8%',
		subPrograms: [
			{
				name: 'Ketahanan Pangan & Operasi Pasar 26 Pasar',
				allocatedT: 'Rp 340 M',
				realizedT: 'Rp 304 M',
				percent: 89.4
			},
			{
				name: 'Hilirisasi Kakao, Kopi Napu & Perikanan Banggai',
				allocatedT: 'Rp 360 M',
				realizedT: 'Rp 318 M',
				percent: 88.3
			},
			{
				name: 'Inkubasi Koperasi, UMKM & Sertifikasi Halal',
				allocatedT: 'Rp 240 M',
				realizedT: 'Rp 213 M',
				percent: 88.8
			}
		]
	},
	{
		id: 'transformasi-spbe',
		code: 'SEKTOR 04',
		title: 'Perlindungan Sosial, Kebencanaan & Tata Kelola SPBE',
		allocatedBillion: 710,
		realizedBillion: 645,
		summary:
			'Kesiapsiagaan darurat BPBD & Call Center 112, dukungan sosial warga rentan, operasional 49 OPD Provinsi, keamanan siber CSIRT, dan portal terbuka sultengprov.go.id.',
		auditNote:
			'Total APBD Provinsi Sulawesi Tengah 2026: Pagu Rp 5.840 M · Realisasi Rp 5.240 M (89,7%)',
		documentRef: 'DPA-SETDA-KOMINFO-2026/04 · Realisasi 90,8%',
		subPrograms: [
			{
				name: 'Jaring Pengaman Sosial & Kesiapsiagaan BPBD 112',
				allocatedT: 'Rp 310 M',
				realizedT: 'Rp 283 M',
				percent: 91.3
			},
			{
				name: 'Infrastruktur Digital, Satu Data & CSIRT Sulteng',
				allocatedT: 'Rp 220 M',
				realizedT: 'Rp 199 M',
				percent: 90.5
			},
			{
				name: 'Tata Kelola Pemerintahan & MPP 13 Kab/Kota',
				allocatedT: 'Rp 180 M',
				realizedT: 'Rp 163 M',
				percent: 90.6
			}
		]
	}
];

export const UMKM_CATEGORIES: readonly UmkmCategory[] = [
	'Semua Produk',
	'Wastra & Kerajinan',
	'Kuliner & Olahan',
	'Komoditas Unggulan'
] as const;

export const UMKM_PRODUCTS: UmkmProduct[] = [
	{
		id: 'tenun-donggala-bomba',
		code: 'UMKM-01',
		name: 'Kain Tenun Sutra Donggala Motif Bomba',
		category: 'Wastra & Kerajinan',
		producer: 'Sentra Tenun Donggala Indah',
		region: 'Kabupaten Donggala',
		nibStatus: 'NIB Terverifikasi · Indikasi Geografis',
		priceRange: 'Rp 850.000 – Rp 2.400.000',
		description:
			'Ditenun manual menggunakan alat tenun bukan mesin (ATBM) oleh pengrajin generasi ketiga dengan pewarna alami motif geometris khas pesisir.',
		contactHandle: '@tenun-donggala-indah',
		image: GOV_IMAGES.umkmTenun,
		imageAlt:
			'Kain tenun sutra Donggala bermotif geometris merah tua dan emas di atas batu vulkanik gelap'
	},
	{
		id: 'kopi-kakao-napu',
		code: 'UMKM-02',
		name: 'Kopi Single-Origin Napu & Kakao Fermentasi',
		category: 'Komoditas Unggulan',
		producer: 'Koperasi Tani Mandiri Dataran Napu',
		region: 'Kabupaten Poso',
		nibStatus: 'NIB Terverifikasi · Halal MUI · SNI',
		priceRange: 'Rp 115.000 – Rp 290.000',
		description:
			'Biji arabika dataran tinggi 1.400 mdpl dan kakao fermentasi 72 jam hasil panen koperasi petani binaan dengan standar sangrai ekspor.',
		contactHandle: '@koperasi-tani-napu',
		image: GOV_IMAGES.umkmCoffee,
		imageAlt:
			'Biji kopi sangrai single-origin, buah kakao fermentasi, dan kemasan kaleng hitam matte di atas batu basalt'
	},
	{
		id: 'vco-murni-parigi',
		code: 'UMKM-03',
		name: 'Virgin Coconut Oil (VCO) Cold-Pressed',
		category: 'Kuliner & Olahan',
		producer: 'UD Kelapa Sejahtera Parigi',
		region: 'Kabupaten Parigi Moutong',
		nibStatus: 'NIB Terverifikasi · BPOM MD · Halal',
		priceRange: 'Rp 65.000 – Rp 145.000',
		description:
			'Minyak kelapa murni olahan dingin tanpa pemanasan berlebih, mempertahankan kandungan asam laurat alami untuk kebutuhan pangan dan kesehatan.',
		contactHandle: '@kelapa-sejahtera-parigi'
	},
	{
		id: 'olahan-rumput-laut-banggai',
		code: 'UMKM-04',
		name: 'Dodol & Tepung Rumput Laut Pesisir Banggai',
		category: 'Kuliner & Olahan',
		producer: 'Kelompok Usaha Pesisir Banggai',
		region: 'Kabupaten Banggai Laut',
		nibStatus: 'NIB Terverifikasi · PIRT · Halal',
		priceRange: 'Rp 35.000 – Rp 95.000',
		description:
			'Olahan rumput laut Eucheuma cottonii budidaya nelayan lokal yang diproses higienis menjadi pangan ringan dan bahan baku industri kuliner.',
		contactHandle: '@pesisir-banggai-olahan'
	}
];

export const JDIH_REGULATIONS: JdihRegulation[] = [
	{
		id: 'jdih-perda-pajak-2024',
		number: 'Perda No. 1 Tahun 2024',
		type: 'Perda',
		year: '2024',
		title: 'Pajak Daerah dan Retribusi Daerah (PKB, BBNKB & Retribusi Layanan Provinsi)',
		status: 'Berlaku',
		topic: 'Pajak & Keuangan',
		summary:
			'Mengatur tarif resmi Pajak Kendaraan Bermotor (PKB), Bea Balik Nama Kendaraan Bermotor, insentif kendaraan listrik 0%, serta daftar retribusi daerah yang sah secara hukum.',
		keyPoints: [
			'Tarif PKB kepemilikan pertama ditetapkan 1,1% dari nilai jual kendaraan bermotor.',
			'Kendaraan bermotor listrik berbasis baterai dibebaskan dari PKB dan BBNKB (Rp 0).',
			'Segala pungutan di luar daftar retribusi Perda ini dinyatakan tidak sah dan dapat dilaporkan ke SP4N-LAPOR!.'
		],
		effectiveDate: 'Berlaku sejak 5 Jan 2024',
		unit: 'Bapenda & Biro Hukum Setda'
	},
	{
		id: 'jdih-pergub-ppdb-2026',
		number: 'Pergub No. 14 Tahun 2026',
		type: 'Pergub',
		year: '2026',
		title: 'Petunjuk Teknis Penerimaan Peserta Didik Baru (PPDB) SMA dan SMK Negeri',
		status: 'Berlaku',
		topic: 'Pendidikan',
		summary:
			'Menetapkan kuota zonasi, afirmasi keluarga prasejahtera, perpindahan tugas orang tua, dan jalur prestasi akademik maupun non-akademik tanpa pungutan biaya pendaftaran.',
		keyPoints: [
			'Pendaftaran daring terbuka bagi lulusan SMP/MTs tanpa biaya formulir (Gratis Rp 0).',
			'Jalur afirmasi minimal 20% dialokasikan bagi pemegang kartu bantuan sosial atau penyandang disabilitas.',
			'Posko bantuan verifikasi berkas tersedia di setiap SMA/SMK Negeri bagi warga tanpa perangkat digital.'
		],
		effectiveDate: 'Berlaku sejak 12 Apr 2026',
		unit: 'Dinas Pendidikan Provinsi'
	},
	{
		id: 'jdih-pergub-spp-2025',
		number: 'Pergub No. 28 Tahun 2025',
		type: 'Pergub',
		year: '2025',
		title: 'Standar Pelayanan Publik Terpadu dan Integrasi Pengaduan SP4N-LAPOR!',
		status: 'Berlaku',
		topic: 'Tata Kelola & Layanan',
		summary:
			'Mewajibkan seluruh dinas provinsi mempublikasikan 6 komponen standar pelayanan dalam format web terbuka (HTML) serta menindaklanjuti aduan warga maksimal 60 hari kerja.',
		keyPoints: [
			'Prinsip No Wrong Door: aduan salah alamat wajib diteruskan internal dalam 3 hari kerja, bukan ditolak.',
			'Aduan tak tertangani melewati 60 hari kerja otomatis dieskalasi ke Inspektorat dan Ombudsman RI.',
			'Identitas pelapor tindak pungutan liar dilindungi kerahasiaannya secara baku.'
		],
		effectiveDate: 'Berlaku sejak 18 Agu 2025',
		unit: 'Biro Organisasi & Inspektorat'
	},
	{
		id: 'jdih-raperda-umkm-2026',
		number: 'Raperda No. 04/Prolegda/2026',
		type: 'Raperda',
		year: '2026',
		title: 'Tata Kelola Pemasaran Produk Pertanian, Perikanan, dan UMKM Daerah',
		status: 'Uji Publik',
		topic: 'UMKM & Ekonomi',
		summary:
			'Rancangan peraturan daerah yang mewajibkan alokasi minimal 40% belanja pengadaan barang/jasa daerah melalui e-Katalog Lokal bagi koperasi dan UMKM terverifikasi NIB.',
		keyPoints: [
			'Masukan warga, asosiasi tani, dan pelaku UMKM diterima secara daring hingga 10 Januari 2027.',
			'Mendorong fasilitasi sertifikasi Halal, PIRT, dan indikasi geografis wastra daerah tanpa biaya.'
		],
		effectiveDate: 'Konsultasi Publik Aktif',
		unit: 'Biro Hukum & Diskop UKM'
	}
];

export const LPSE_TENDERS: LpseTender[] = [
	{
		id: 'lpse-01',
		code: 'RUP-2026-48102',
		packageName: 'Preservasi Koridor Kebun Kopi (Palu–Parigi) & Drainase Jalan Provinsi',
		agency: 'Dinas Bina Marga & Penataan Ruang Sulteng',
		method: 'Tender Terbuka · LPSE',
		hpsBillion: 'Rp 148,5 M',
		contractValue: 'Rp 141,2 M',
		winner: 'PT Karya Infrastruktur Sulawesi Tbk (KSO)',
		status: 'Pelaksanaan Kontrak',
		year: '2026'
	},
	{
		id: 'lpse-02',
		code: 'RUP-2026-49215',
		packageName: 'Pengadaan Peralatan Ruang ICU & Radiologi RSUD Undata Palu',
		agency: 'Dinas Kesehatan & RSUD Undata Prov. Sulteng',
		method: 'e-Purchasing · e-Katalog',
		hpsBillion: 'Rp 42,8 M',
		contractValue: 'Rp 40,6 M',
		winner: 'PT Medika Presisi Indonesia',
		status: 'Selesai Diaudit',
		year: '2026'
	},
	{
		id: 'lpse-03',
		code: 'RUP-2026-50188',
		packageName: 'Revitalisasi Bengkel Praktik & Laboratorium Komputer 18 SMK Negeri Sulteng',
		agency: 'Dinas Pendidikan Prov. Sulawesi Tengah',
		method: 'Tender Terbuka · LPSE',
		hpsBillion: 'Rp 36,4 M',
		contractValue: 'Rp 34,9 M',
		winner: 'CV Bina Edukasi Mandiri',
		status: 'Pelaksanaan Kontrak',
		year: '2026'
	},
	{
		id: 'lpse-04',
		code: 'RUP-2026-51403',
		packageName: 'Rehabilitasi Jaringan Irigasi Gumbasa & Pengendalian Banjir Sungai Palu',
		agency: 'Dinas CIKASDA Prov. Sulawesi Tengah',
		method: 'Seleksi Terbuka · LPSE',
		hpsBillion: 'Rp 52,0 M',
		contractValue: 'Dalam Evaluasi',
		winner: 'Tahap Pembuktian Kualifikasi (5 Peserta)',
		status: 'Evaluasi Penawaran',
		year: '2026'
	}
];

export const AUDITED_FINANCIAL_REPORTS: AuditedFinancialReport[] = [
	{
		id: 'lkpd-2025',
		code: 'LKPD-2025-AUDITED',
		title: 'Laporan Keuangan Pemerintah Daerah (LKPD) Prov. Sulawesi Tengah Audited BPK RI 2025',
		period: 'Tahun Anggaran 2025',
		auditorOpinion: 'Wajar Tanpa Pengecualian (WTP) · 11× Berturut-turut',
		summary:
			'Menyajikan Neraca Daerah, Laporan Realisasi Anggaran (LRA), Laporan Arus Kas (LAK), Laporan Operasional, dan inventaris aset daerah Sulawesi Tengah dalam format HTML terbuka dan CSV.',
		highlights: [
			{ label: 'Total Pendapatan Daerah', value: 'Rp 5,62 T' },
			{ label: 'Total Belanja Terealisasi', value: 'Rp 5,31 T' },
			{ label: 'Total Aset Daerah', value: 'Rp 15,48 T' }
		]
	},
	{
		id: 'lra-2026-q3',
		code: 'LRA-2026-TW4',
		title: 'Laporan Realisasi Anggaran (LRA) APBD Provinsi Sulawesi Tengah 2026',
		period: 'Januari – Desember 2026',
		auditorOpinion: 'Review Inspektorat & BPKAD Sulteng · Terbuka Publik',
		summary:
			'Membandingkan pagu APBD 2026 (Rp 5.840 M) terhadap realisasi belanja daerah (Rp 5.240 M / 89,7%) lintas sektor pendidikan, kesehatan, infrastruktur, dan ekonomi kerakyatan.',
		highlights: [
			{ label: 'Pagu APBD 2026', value: 'Rp 5,84 T' },
			{ label: 'Realisasi Belanja', value: 'Rp 5,24 T (89,7%)' },
			{ label: 'Sisa Kas & Pembiayaan', value: 'Rp 600 M' }
		]
	}
];

export const OPEN_DATASETS: OpenDataset[] = [
	{
		id: 'data-apbd-2026',
		code: 'DATA-01',
		title: 'Realisasi APBD Provinsi Sulawesi Tengah per Sektor (2026)',
		domain: 'Ekonomi & Pangan',
		updatedAt: '24 Des 2026',
		format: 'CSV',
		rowCount: '4 sektor · Total Rp 5.840 M',
		agency: 'BPKAD Prov. Sulawesi Tengah',
		summary:
			'Dataset terbuka pagu anggaran, realisasi belanja (Rp 5.240 M / 89,7%), dan persentase serapan per sektor prioritas dalam format CSV siap olah.',
		headers: [
			'Kode_Sektor',
			'Sektor_Belanja',
			'Pagu_Miliar_Rp',
			'Realisasi_Miliar_Rp',
			'Serapan_Persen'
		],
		rows: [
			['SEKTOR-01', 'Infrastruktur & Konektivitas Wilayah', '1680', '1480', '88.1'],
			['SEKTOR-02', 'Pendidikan & Kesehatan (RSUD Undata)', '2510', '2280', '90.8'],
			['SEKTOR-03', 'Ekonomi Kerakyatan, Pangan & UMKM', '940', '835', '88.8'],
			['SEKTOR-04', 'Sosial, Kebencanaan & Tata Kelola SPBE', '710', '645', '90.8']
		]
	},
	{
		id: 'data-harga-pangan',
		code: 'DATA-02',
		title: 'Pemantauan Harga Pangan Pokok Harian di 26 Pasar Rakyat Sulawesi Tengah',
		domain: 'Ekonomi & Pangan',
		updatedAt: '25 Des 2026',
		format: 'CSV',
		rowCount: '4 komoditas utama · 26 pasar',
		agency: 'Disperindag & Dinas Pangan Sulteng',
		summary:
			'Rata-rata harga komoditas pokok harian (beras, minyak goreng, cabai, telur) di 26 pasar rakyat 13 kabupaten/kota Sulawesi Tengah.',
		headers: ['Komoditas', 'Harga_Rata_Rata', 'Tren_Mingguan', 'Cakupan_Pasar'],
		rows: [
			['Beras Medium', 'Rp 13.800/kg', 'Stabil', '26 Pasar Rakyat Sulteng'],
			['Minyak Goreng Minyakita', 'Rp 15.700/L', 'Stabil', 'Sesuai HET Nasional'],
			['Cabai Rawit Merah', 'Rp 48.000/kg', 'Turun 3%', 'Pasokan Panen Parigi & Sigi'],
			['Telur Ayam Ras', 'Rp 30.000/kg', 'Stabil', '26 Pasar Rakyat Sulteng']
		]
	},
	{
		id: 'data-kinerja-layanan',
		code: 'DATA-03',
		title: 'Indeks Kepuasan Masyarakat (IKM) & Kinerja Penyelesaian Aduan 2026',
		domain: 'Kinerja Layanan',
		updatedAt: '18 Des 2026',
		format: 'CSV',
		rowCount: '6 kanal layanan utama',
		agency: 'Biro Organisasi & Diskominfo',
		summary:
			'Laporan publik kinerja layanan (waktu penyelesaian rata-rata, kepuasan warga, dan tingkat penyelesaian aduan SP4N-LAPOR!).',
		headers: ['Layanan', 'Rata_Waktu_Selesai', 'Skor_IKM_100', 'Aduan_Selesai_Persen'],
		rows: [
			['Pajak Kendaraan & e-Samsat', '15 Menit', '91.2', '98.4%'],
			['Perizinan NIB OSS RBA', '1 Hari Kerja', '90.6', '97.1%'],
			['PPDB SMA/SMK Negeri', '2 Hari Kerja', '88.5', '96.0%'],
			['Rujukan RSUD & Jamkesda', '1x24 Jam', '89.1', '95.8%'],
			['SP4N-LAPOR! Pengaduan', '4,2 Hari Kerja', '87.9', '94.6%'],
			['Permohonan Informasi PPID', '5,1 Hari Kerja', '92.0', '99.1%']
		]
	}
];
