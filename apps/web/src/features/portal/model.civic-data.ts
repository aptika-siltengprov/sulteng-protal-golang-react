import type {
	AuditedFinancialReport,
	DailyEssentialPulse,
	EmergencyAlert,
	JdihRegulation,
	LpseTender,
	NoWrongDoorCategory,
	OfflineServiceCounter,
	OpenDataset,
	PolicyConsultation,
	PopularSearchTag
} from './model.types';

export const ACTIVE_EMERGENCY_ALERT: EmergencyAlert = {
	id: 'alert-cuaca-pesisir-2026-12',
	level: 'Waspada',
	category: 'Informasi Serta-Merta · Sungai Palu & Gumbasa',
	title: 'Hujan Lebat & Kenaikan Debit Sungai Palu–Gumbasa serta Potensi Longsor Kebun Kopi',
	summary:
		'BMKG Stasiun Meteorologi Mutiara SIS Al-Jufri Palu dan BPBD Provinsi Sulawesi Tengah menetapkan status Waspada kenaikan debit Sungai Palu (165 cm) dan potensi longsor ringan di Koridor Kebun Kopi. Posko evakuasi siaga 24 jam.',
	affectedAreas:
		'Kota Palu (Bantaran Sungai Palu), Kab. Sigi (Gumbasa & Dolo), Kab. Donggala & Koridor Kebun Kopi',
	updatedAt: 'Diperbarui 25 Des 2026 · 08:15 WITA',
	sourceAgency: 'BPBD Provinsi Sulawesi Tengah & BMKG Mutiara SIS Al-Jufri Palu',
	legalBasis: 'UU No. 14/2008 & PerKI No. 1/2021 Pasal 19 (Informasi Serta-Merta)',
	actionSteps: [
		'Waspadai genangan di bantaran Sungai Palu–Gumbasa dan pantau tinggi muka air pos Jembatan IV Palu.',
		'Tunda perjalanan malam melintasi Koridor Kebun Kopi (Palu–Parigi) saat hujan berintensitas lebat.',
		'Laporkan tanggul kritis, pohon tumbang, atau kebutuhan evakuasi medis segera ke Call Center 112 (bebas pulsa).'
	],
	evacuationPoints: [
		'Posko Utama BPBD Prov. Sulawesi Tengah · Jl. Soekarno-Hatta KM 5 Palu (Kapasitas 600 warga)',
		'GOR Siranindi Kota Palu · Jl. Moh. Hatta (Akses ramah kursi roda & posko medis)',
		'Kantor Kecamatan Dolo · Kabupaten Sigi & Aula Banawa · Kabupaten Donggala (Posko logistik 24 jam)'
	],
	hotlines: [
		{
			label: 'Darurat Terpadu Sulawesi Tengah',
			number: '112',
			note: 'Gratis 24 Jam · Bencana, Damkar, Evakuasi'
		},
		{
			label: 'Bantuan Medis & RSUD Undata',
			number: '119',
			note: 'PSC 119 · Ambulans & IGD Rujukan'
		},
		{
			label: 'Basarnas Palu & Pusdalops BPBD',
			number: '115 · (0451) 421111',
			note: 'Evakuasi Banjir & Longsor 24 Jam'
		}
	]
};

export const DAILY_ESSENTIALS_PULSE: DailyEssentialPulse = {
	weather: {
		location: 'Kota Palu & Teluk Palu',
		tempC: 30,
		condition: 'Berawan · Hujan Sore',
		humidity: '76%',
		windKmh: '16 km/j Barat Laut',
		advisory: 'Potensi hujan sedang di Palu, Sigi & Parigi pada pukul 15:30–20:00 WITA.'
	},
	floodMonitor: {
		station: 'Pos Sungai Palu · Jembatan IV Palu',
		waterLevelCm: 165,
		status: 'Waspada',
		updatedAt: '08:15 WITA',
		note: 'Tinggi muka air 165 cm (Waspada); Pos Sungai Poso & Sungai Lariang dalam status Normal.'
	},
	staplePrices: [
		{
			commodity: 'Beras Medium',
			price: 'Rp 13.800 / kg',
			trend: 'Stabil',
			market: 'Rata-rata 26 Pasar Rakyat Sulteng'
		},
		{
			commodity: 'Minyak Goreng Minyakita',
			price: 'Rp 15.700 / L',
			trend: 'Stabil',
			market: 'Sesuai HET Nasional'
		},
		{
			commodity: 'Cabai Rawit Merah',
			price: 'Rp 48.000 / kg',
			trend: 'Turun 3%',
			market: 'Pasokan Panen Parigi & Sigi'
		},
		{
			commodity: 'Telur Ayam Ras',
			price: 'Rp 30.000 / kg',
			trend: 'Stabil',
			market: 'Rata-rata 26 Pasar Rakyat Sulteng'
		}
	],
	counterStatus: {
		statusLabel: 'Loket MPP Kota Palu & Samsat Buka Normal',
		hoursToday: '08:00 – 16:00 WITA (Istirahat 12:00–13:00)',
		holidayNotice:
			'Hari libur nasional loket tatap muka tutup; layanan daring, IGD RSUD Undata, dan Call Center 112 tetap aktif 24 jam.'
	}
};

export const POPULAR_SEARCH_TAGS: readonly PopularSearchTag[] = [
	{ label: 'Pajak Kendaraan', query: 'Pajak Kendaraan' },
	{ label: 'PPDB / SPMB', query: 'PPDB' },
	{ label: 'OSS / NIB', query: 'OSS' },
	{ label: 'LaporSulteng', query: 'SP4N' },
	{ label: 'APBD 2026', query: 'APBD' },
	{ label: 'Perda JDIH', query: 'Perda' },
	{ label: 'RSUD Undata', query: 'RSUD' }
] as const;

export const SERVICE_CHARTER_STATEMENT = {
	title: 'Maklumat Pelayanan Publik Provinsi Sulawesi Tengah',
	legalBasis: 'UU No. 25 Tahun 2009 Pasal 21 & PermenPAN-RB No. 15 Tahun 2014',
	pledge:
		'Dengan ini seluruh 49 perangkat daerah Provinsi Sulawesi Tengah menyatakan sanggup menyelenggarakan pelayanan sesuai standar persyaratan, prosedur, waktu, dan biaya (Rp 0 untuk layanan gratis) yang ditetapkan. Apabila tidak menepati janji ini, kami siap menerima sanksi dan memberikan kompensasi layanan sesuai peraturan perundang-undangan.',
	browseWithoutLoginNote:
		'Prinsip Minimisasi Data (UU PDP No. 27/2022): Warga dapat membaca seluruh syarat, langkah prosedur, tarif resmi, dan dokumen publik sultengprov.go.id tanpa wajib membuat akun.'
} as const;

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

export const POLICY_CONSULTATIONS: PolicyConsultation[] = [
	{
		id: 'konsultasi-raperda-umkm',
		code: 'KONSUL-2026-01',
		title: 'Uji Publik Raperda Perlindungan Lahan Pertanian & Irigasi Lembah Palu–Sigi',
		agency: 'Biro Hukum & Dinas Tanaman Pangan Hortikultura Sulteng',
		deadline: '31 Januari 2027',
		status: 'Dibuka',
		summary:
			'Mengundang petani, akademisi, dan masyarakat Sulawesi Tengah memberi masukan atas penetapan zona lahan pangan berkelanjutan dan skema insentif petani.',
		keyQuestions: [
			'Apakah batas zona lindung irigasi Gumbasa–Palu sudah selaras dengan kebutuhan petani lokal?',
			'Dukungan sarana pascapanen apa yang paling mendesak diatur dalam pasal turunan?'
		],
		initialCommentCount: 276
	},
	{
		id: 'konsultasi-tarif-brt',
		code: 'KONSUL-2026-02',
		title: 'Konsultasi Rancangan Pergub Rute Baru Koridor Trans Palu–Sigi–Donggala 2027',
		agency: 'Dinas Perhubungan Prov. Sulawesi Tengah',
		deadline: '20 Januari 2027',
		status: 'Dibuka',
		summary:
			'Penjaringan usulan titik halte prioritas dekat sekolah dan pasar rakyat, jam operasional pagi/malam, serta tarif subsidi Rp 0 bagi pelajar SMA/SMK, lansia, dan penyandang disabilitas.',
		keyQuestions: [
			'Koridor atau kawasan permukiman mana yang paling membutuhkan penambahan jam keberangkatan?',
			'Fasilitas aksesibilitas halte apa yang perlu diprioritaskan pada tahap pertama?'
		],
		initialCommentCount: 418
	}
];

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
