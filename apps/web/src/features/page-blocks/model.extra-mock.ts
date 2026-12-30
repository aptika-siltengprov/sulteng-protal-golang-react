import { GOV_IMAGES } from '@/components/portal';
import type { PortalRoute } from '@/components/portal';

export type ExtraPageBlockType =
	| 'text-editorial-lead'
	| 'text-two-column'
	| 'text-sidebar-notes'
	| 'text-numbered-brief'
	| 'news-featured-split'
	| 'news-editorial-grid'
	| 'news-popular-ranked'
	| 'news-compact-wire'
	| 'team-portrait-grid'
	| 'team-directory-roster';

export interface TextEditorialLeadBlock {
	id: string;
	type: 'text-editorial-lead';
	eyebrow: string;
	title: string;
	lead: string;
	paragraphs: string[];
	metaItems: Array<{ label: string; value: string }>;
	footnote: string;
}

export interface TextTwoColumnBlock {
	id: string;
	type: 'text-two-column';
	eyebrow: string;
	mutedHeadline: string;
	primaryHeadline: string;
	leftColumnTitle: string;
	leftParagraphs: string[];
	rightColumnTitle: string;
	rightParagraphs: string[];
	takeawayLabel: string;
	takeawayText: string;
}

export interface TextSidebarNotesBlock {
	id: string;
	type: 'text-sidebar-notes';
	eyebrow: string;
	title: string;
	sections: Array<{
		index: string;
		heading: string;
		body: string;
	}>;
	sidebarTitle: string;
	notes: Array<{
		label: string;
		value: string;
	}>;
}

export interface TextNumberedBriefBlock {
	id: string;
	type: 'text-numbered-brief';
	eyebrow: string;
	title: string;
	intro: string;
	items: Array<{
		number: string;
		heading: string;
		paragraph: string;
		tag: string;
	}>;
}

export interface BlockNewsArticleItem {
	id: string;
	title: string;
	category: 'Berita' | 'Pengumuman' | 'Pelatihan' | 'Artikel';
	date: string;
	readTime: string;
	author: string;
	viewsLabel: string;
	excerpt: string;
	body: string[];
	image?: string;
	imageAlt?: string;
	isPopular?: boolean;
}

export interface NewsFeaturedSplitBlock {
	id: string;
	type: 'news-featured-split';
	eyebrow: string;
	title: string;
	subtitle: string;
	modeLabel: 'Terbaru' | 'Populer';
	featuredArticle: BlockNewsArticleItem;
	sideArticles: BlockNewsArticleItem[];
	archiveRoute: PortalRoute;
}

export interface NewsEditorialGridBlock {
	id: string;
	type: 'news-editorial-grid';
	eyebrow: string;
	title: string;
	subtitle: string;
	modeLabel: 'Terbaru' | 'Pilihan Redaksi';
	articles: BlockNewsArticleItem[];
	archiveRoute: PortalRoute;
}

export interface NewsPopularRankedBlock {
	id: string;
	type: 'news-popular-ranked';
	eyebrow: string;
	title: string;
	summary: string;
	periodLabel: string;
	articles: BlockNewsArticleItem[];
	archiveRoute: PortalRoute;
}

export interface NewsCompactWireBlock {
	id: string;
	type: 'news-compact-wire';
	eyebrow: string;
	title: string;
	recentArticles: BlockNewsArticleItem[];
	popularArticles: BlockNewsArticleItem[];
	archiveRoute: PortalRoute;
}

export interface TeamMemberProfile {
	id: string;
	name: string;
	role: string;
	unit: string;
	bio: string;
	focusArea: string;
	contact: string;
	portrait?: string;
	portraitAlt?: string;
	initials: string;
}

export interface TeamPortraitGridBlock {
	id: string;
	type: 'team-portrait-grid';
	eyebrow: string;
	title: string;
	subtitle: string;
	members: TeamMemberProfile[];
}

export interface TeamDirectoryRosterBlock {
	id: string;
	type: 'team-directory-roster';
	eyebrow: string;
	title: string;
	subtitle: string;
	unitSummary: string;
	members: TeamMemberProfile[];
}

export type ExtraPageBlock =
	| TextEditorialLeadBlock
	| TextTwoColumnBlock
	| TextSidebarNotesBlock
	| TextNumberedBriefBlock
	| NewsFeaturedSplitBlock
	| NewsEditorialGridBlock
	| NewsPopularRankedBlock
	| NewsCompactWireBlock
	| TeamPortraitGridBlock
	| TeamDirectoryRosterBlock;

export const EXTRA_BLOCK_CATALOG_ENTRIES = [
	{
		type: 'text-editorial-lead' as const,
		index: '13',
		name: 'Paragraf Tajuk Editorial (Varian 1)',
		category: 'Teks & Paragraf' as const,
		role: 'body' as const,
		summary:
			'Blok teks murni satu kolom berukur 65 karakter dengan paragraf pembuka tegas dan metadata kebijakan di kiri.',
		bestFor: 'Penjelasan resmi program, maklumat layanan, dan narasi utama tanpa gangguan visual'
	},
	{
		type: 'text-two-column' as const,
		index: '14',
		name: 'Paragraf Dua Kolom Sejajar (Varian 2)',
		category: 'Teks & Paragraf' as const,
		role: 'body' as const,
		summary:
			'Teks paragraf murni terbagi dua kolom sejajar bersekat garis tipis dengan ringkasan inti di bagian dasar.',
		bestFor: 'Membandingkan latar belakang kebijakan dan dampak lapangan dalam format esai bersih'
	},
	{
		type: 'text-sidebar-notes' as const,
		index: '15',
		name: 'Paragraf & Catatan Pinggir (Varian 3)',
		category: 'Teks & Paragraf' as const,
		role: 'body' as const,
		summary:
			'Narasi paragraf terstruktur 8 kolom didampingi panel catatan referensi hukum dan penanggung jawab di sisi kanan.',
		bestFor:
			'Naskah regulasi ringkas, dasar hukum layanan, dan pedoman operasional perangkat daerah'
	},
	{
		type: 'text-numbered-brief' as const,
		index: '16',
		name: 'Paragraf Ringkas Bernomor (Varian 4)',
		category: 'Teks & Paragraf' as const,
		role: 'body' as const,
		summary:
			'Deretan paragraf informatif bernomor 01–04 dalam baris horizontal bersekat garis untuk pemindaian cepat.',
		bestFor: 'Butir prinsip layanan, hak warga, atau ringkasan eksekutif tanpa kartu berat'
	},
	{
		type: 'news-featured-split' as const,
		index: '17',
		name: 'Berita Terbaru · Sorotan & Daftar (Varian 1)',
		category: 'Berita & Artikel' as const,
		role: 'body' as const,
		summary:
			'Komposisi redaksional 12 kolom: 1 berita utama berfoto di kiri dan 3 berita terbaru ringkas di sisi kanan.',
		bestFor: 'Menampilkan berita utama terkini bersama kabar daerah lain secara proporsional'
	},
	{
		type: 'news-editorial-grid' as const,
		index: '18',
		name: 'Berita Terbaru · Kisi 3 Kolom (Varian 2)',
		category: 'Berita & Artikel' as const,
		role: 'body' as const,
		summary:
			'Grid editorial 3 kolom berfoto 16:10 dengan kategori, tanggal, estimasi waktu baca, dan pratinjau baca penuh.',
		bestFor: 'Etalase artikel terbaru, pengumuman resmi, dan liputan kegiatan lintas kabupaten'
	},
	{
		type: 'news-popular-ranked' as const,
		index: '19',
		name: 'Artikel Populer · Peringkat Terbaca (Varian 3)',
		category: 'Berita & Artikel' as const,
		role: 'body' as const,
		summary:
			'Daftar peringkat 01–05 artikel paling banyak dibaca lengkap dengan jumlah pembaca tabular dan sumber OPD.',
		bestFor: 'Menyoroti berita, pengumuman, atau panduan populer yang paling dicari masyarakat'
	},
	{
		type: 'news-compact-wire' as const,
		index: '20',
		name: 'Arus Berita · Terbaru & Populer (Varian 4)',
		category: 'Berita & Artikel' as const,
		role: 'body' as const,
		summary:
			'Aliran berita padat 2 kolom dengan sakelar interaktif antara Berita Terbaru dan Artikel Populer.',
		bestFor: 'Halaman informasi cepat yang memerlukan daftar kabar terbaru sekaligus terpopuler'
	},
	{
		type: 'team-portrait-grid' as const,
		index: '21',
		name: 'Profil Tim & Pimpinan · Kisi Potret (Varian 1)',
		category: 'Tim & Organisasi' as const,
		role: 'body' as const,
		summary:
			'Kisi 4 kolom berbingkai potret 4:5 dengan nama, jabatan, unit kerja, ringkasan mandat, dan kontak resmi.',
		bestFor: 'Memperkenalkan jajaran pimpinan daerah, ketua gugus tugas, atau narahubung inti'
	},
	{
		type: 'team-directory-roster' as const,
		index: '22',
		name: 'Susunan Tim Pelaksana · Direktori (Varian 2)',
		category: 'Tim & Organisasi' as const,
		role: 'body' as const,
		summary:
			'Direktori tim terstruktur 2 kolom bernomor dengan monogram inisial arsitektural, bidang tugas, dan kanal koordinasi.',
		bestFor: 'Daftar tim teknis pokja, PPID pelaksana, atau koordinator wilayah hingga 6+ personel'
	}
] as const;

const SHARED_ARTICLES: readonly BlockNewsArticleItem[] = [
	{
		id: 'art-rakor-umkm-2026',
		title:
			'Rapat Koordinasi Penguatan Koperasi Kelurahan & Digitalisasi 25 Ribu Pelaku UMKM Daerah',
		category: 'Berita',
		date: '25 Des 2026',
		readTime: '3 mnt baca',
		author: 'Diskop UKM & PPID Pelaksana',
		viewsLabel: '18.420 pembaca',
		excerpt:
			'Pemerintah Provinsi menyepakati integrasi data koperasi desa dengan sistem verifikasi KUR elektronik guna mempercepat pembiayaan usaha produktif di 13 kabupaten/kota.',
		body: [
			'Pemerintah Provinsi Sulawesi Tengah bersama 13 pemerintah kabupaten/kota resmi menyepakati peta jalan percepatan digitalisasi koperasi dan UMKM dalam Rapat Koordinasi Evaluasi Ekonomi Daerah Tahun 2026 di Palu.',
			'Melalui integrasi basis data tunggal antara Dinas Koperasi & UKM dengan perbankan penyalur, pelaku usaha mikro ber-NIB kini dapat memangkas waktu verifikasi Kredit Usaha Rakyat dari 14 hari kerja menjadi maksimal 3 hari kerja.',
			'Program ini turut dilengkapi pendampingan kurasi kemasan, sertifikasi halal gratis, serta jalur tayang prioritas ke e-Katalog Lokal pengadaan pemerintah daerah.'
		],
		image: GOV_IMAGES.umkmSummit,
		imageAlt: 'Peserta rapat koordinasi digitalisasi koperasi dan UMKM Provinsi Sulawesi Tengah',
		isPopular: true
	},
	{
		id: 'art-pkb-kebun-kopi-2026',
		title: 'Pemutihan Denda Pajak Kendaraan Bermotor & Progres Koridor Kebun Kopi 91,4%',
		category: 'Pengumuman',
		date: '22 Des 2026',
		readTime: '2 mnt baca',
		author: 'Bapenda & Dinas BMPR Sulteng',
		viewsLabel: '24.910 pembaca',
		excerpt:
			'Bapenda membuka program pembebasan sanksi denda PKB hingga 31 Desember 2026 bersamaan dengan percepatan stabilisasi lereng jalur logistik Palu–Parigi.',
		body: [
			'Badan Pendapatan Daerah Provinsi Sulawesi Tengah menetapkan pembebasan denda administratif Pajak Kendaraan Bermotor (PKB) serta BBNKB penyerahan kedua hingga 31 Desember 2026 di seluruh 13 UPT Samsat dan gerai MPP Kota Palu.',
			'Secara paralel, Dinas Bina Marga dan Penataan Ruang melaporkan capaian fisik Koridor Kebun Kopi telah mencapai 91,4 persen dengan fokus finishing bahu jalan, drainase, dan rambu penerangan tenaga surya.'
		],
		image: GOV_IMAGES.infrastructure,
		imageAlt:
			'Jembatan pesisir Teluk Palu dan jalur logistik utama Sulawesi Tengah pada malam hari',
		isPopular: true
	},
	{
		id: 'art-spmb-beasiswa-2026',
		title: 'Jadwal SPMB SMA/SMK/SLB Negeri & Beasiswa BERANI Cerdas 2026 di 13 Kab/Kota',
		category: 'Pengumuman',
		date: '19 Des 2026',
		readTime: '3 mnt baca',
		author: 'Dinas Pendidikan Prov. Sulteng',
		viewsLabel: '31.640 pembaca',
		excerpt:
			'Pendaftaran SMA/SMK Negeri tanpa pungutan biaya serta pembukaan verifikasi Beasiswa BERANI Cerdas kuota 12.500 mahasiswa Sulawesi Tengah.',
		body: [
			'Dinas Pendidikan Provinsi Sulawesi Tengah merilis petunjuk teknis SPMB Tahun Ajaran 2026/2027 beserta pembukaan gelombang verifikasi Beasiswa BERANI Cerdas bagi mahasiswa asal 13 kabupaten/kota.',
			'Posko bantuan verifikasi berkas tersedia gratis di setiap SMA/SMK Negeri dan Mal Pelayanan Publik Kota Palu bagi orang tua atau pendaftar tanpa perangkat pribadi.'
		],
		image: GOV_IMAGES.civicHall,
		imageAlt: 'Kompleks Kantor Gubernur Provinsi Sulawesi Tengah di Kota Palu',
		isPopular: true
	},
	{
		id: 'art-berani-sehat-undata',
		title: 'Aktivasi Cepat BERANI Sehat & Layanan IGD 24 Jam RSUD Undata Tanpa Uang Muka',
		category: 'Artikel',
		date: '17 Des 2026',
		readTime: '4 mnt baca',
		author: 'Dinas Kesehatan & RSUD Undata',
		viewsLabel: '15.280 pembaca',
		excerpt:
			'Panduan lengkap bagi warga Sulawesi Tengah memanfaatkan layanan rujukan berjenjang, PSC 119, dan penanganan gawat darurat berbasis KTP domisili.',
		body: [
			'Cakupan jaminan kesehatan daerah Sulawesi Tengah mencapai 98,4 persen penduduk. Dalam situasi gawat darurat, pasien berhak langsung ditangani di IGD RSUD Undata Palu tanpa uang muka sementara verifikasi domisili dilakukan paralel.',
			'Untuk layanan rawat jalan spesialis, masyarakat disarankan membawa surat rujukan elektronik dari Puskesmas/FKTP guna mempercepat proses antrean poli.'
		],
		image: GOV_IMAGES.kegiatanMpp,
		imageAlt:
			'Loket pendampingan layanan publik dan informasi kesehatan di Mal Pelayanan Publik Palu',
		isPopular: true
	},
	{
		id: 'art-uji-publik-raperda',
		title: 'Uji Publik Raperda Perlindungan Lahan Pertanian & Irigasi Lembah Palu–Sigi',
		category: 'Berita',
		date: '14 Des 2026',
		readTime: '2 mnt baca',
		author: 'Biro Hukum & DTPH Sulteng',
		viewsLabel: '9.840 pembaca',
		excerpt:
			'Petani, akademisi, dan masyarakat Sulawesi Tengah diundang menyampaikan masukan tertulis atas naskah akademik perlindungan lahan pangan berkelanjutan.',
		body: [
			'Biro Hukum Setda Provinsi Sulawesi Tengah membuka konsultasi publik terhadap Rancangan Peraturan Daerah Perlindungan Lahan Pertanian dan Jaringan Irigasi Lembah Palu–Sigi.',
			'Naskah akademik lengkap dapat diunduh tanpa login melalui arsip PPID berkode PPID-2026-019.'
		],
		image: GOV_IMAGES.kegiatanField,
		imageAlt: 'Peninjauan lapangan jaringan irigasi dan infrastruktur daerah Sulawesi Tengah',
		isPopular: false
	},
	{
		id: 'art-vco-wastra-donggala',
		title: 'Pelatihan Nilai Tambah VCO Standar Ekspor & Indikasi Geografis Wastra Donggala',
		category: 'Pelatihan',
		date: '10 Des 2026',
		readTime: '3 mnt baca',
		author: 'UPT Balai Pelatihan KUKM',
		viewsLabel: '12.190 pembaca',
		excerpt:
			'Sebanyak 80 pengrajin tenun sutra dan kelompok tani kelapa mengikuti bimbingan teknis uji mutu pangan serta pengemasan ekspor tanpa biaya.',
		body: [
			'Dinas Koperasi & UKM menyelenggarakan bimbingan teknis produksi Virgin Coconut Oil (VCO) metode cold-pressed dan pendampingan sertifikasi Indikasi Geografis tenun sutra Donggala.',
			'Seluruh peserta memperoleh fasilitasi foto katalog profesional dan kurasi masuk etalase e-Katalog Lokal.'
		],
		image: GOV_IMAGES.umkmTenun,
		imageAlt: 'Kain tenun sutra Donggala motif Bomba karya perajin Sulawesi Tengah',
		isPopular: true
	}
];

function buildExtraBlocksForTopic(topicId: string): Record<ExtraPageBlockType, ExtraPageBlock> {
	const byTopic: Record<
		string,
		{
			eyebrow: string;
			leadTitle: string;
			leadIntro: string;
			leadBody: string[];
			legalBasis: string;
			unit: string;
			twoColMuted: string;
			twoColPrimary: string;
			twoColLeftTitle: string;
			twoColLeft: string[];
			twoColRightTitle: string;
			twoColRight: string[];
			twoColTakeaway: string;
			sidebarTitle: string;
			sidebarSections: Array<{ index: string; heading: string; body: string }>;
			numberedTitle: string;
			numberedIntro: string;
			numberedItems: Array<{ number: string; heading: string; paragraph: string; tag: string }>;
			teamEyebrow: string;
			teamTitle: string;
			rosterTitle: string;
			rosterUnitSummary: string;
			articleOffset: number;
		}
	> = {
		'beasiswa-berani-cerdas': {
			eyebrow: 'Naskah Kebijakan Pendidikan · 2026',
			leadTitle:
				'Mengapa akses pendidikan tinggi tanpa pungutan menjadi fondasi pemerataan 13 kabupaten/kota',
			leadIntro:
				'Beasiswa BERANI Cerdas dirancang bukan sekadar bantuan biaya semester, melainkan instrumen strategis agar putra-putri Sulawesi Tengah dari wilayah pesisir, pegunungan, dan kepulauan memiliki peluang lulus tepat waktu yang setara.',
			leadBody: [
				'Selama lima tahun terakhir, kesenjangan biaya hidup dan Uang Kuliah Tunggal (UKT) menjadi penyebab utama mahasiswa semester pertengahan menunda studi. Pemerintah Provinsi mengalokasikan Rp 186 miliar dalam APBD 2026 untuk menutup beban tersebut melalui penyaluran non-tunai langsung ke rekening resmi perguruan tinggi.',
				'Seluruh mekanisme verifikasi disederhanakan menggunakan pemadanan data kependudukan dan PDDIKTI. Mahasiswa tidak diminta mengurus rekomendasi berjenjang yang berbelit, serta seluruh tahapan seleksi dipublikasikan terbuka agar dapat diawasi masyarakat.'
			],
			legalBasis: 'Pergub Sulteng No. 14/2026 · RPJMD 2025–2030',
			unit: 'Dinas Pendidikan Prov. Sulawesi Tengah',
			twoColMuted: 'Tantangan akses pendidikan di wilayah kepulauan',
			twoColPrimary: 'dijawab melalui skema afirmasi 60% dan verifikasi digital satu pintu.',
			twoColLeftTitle: 'Latar Belakang & Pemetaan Kebutuhan',
			twoColLeft: [
				'Sebaran geografis Sulawesi Tengah yang mencakup 13 kabupaten/kota dan kawasan kepulauan Banggai hingga Tojo Una-Una menuntut pendekatan seleksi yang adil terhadap kondisi sosial-ekonomi keluarga.',
				'Dengan menetapkan kuota afirmasi sebesar 60 persen bagi keluarga prasejahtera serta 40 persen bagi jalur prestasi dan riset daerah, distribusi penerima dapat menjangkau kecamatan terjauh tanpa mengorbankan standar akademik.'
			],
			twoColRightTitle: 'Tata Kelola Penyaluran & Pengawasan',
			twoColRight: [
				'Setiap pencairan dilakukan langsung ke perguruan tinggi berdasarkan tagihan UKT resmi yang tervalidasi. Tidak ada pemotongan administrasi maupun perantara pihak ketiga dalam bentuk apa pun.',
				'Masyarakat dapat memeriksa kuota per klaster wilayah serta melaporkan indikasi ketidaksesuaian secara anonim melalui kanal LaporSulteng yang diawasi Inspektorat Daerah.'
			],
			twoColTakeaway:
				'Seluruh proses pendaftaran, verifikasi berkas, hingga pencairan UKT tidak dipungut biaya (Rp 0) dan dapat dipantau terbuka menggunakan nomor registrasi.',
			sidebarTitle: 'Ketentuan Utama & Ruang Lingkup Program',
			sidebarSections: [
				{
					index: '01',
					heading: 'Syarat Domisili & Status Kemahasiswaan',
					body: 'Pendaftar wajib memiliki KTP-el dan Kartu Keluarga Provinsi Sulawesi Tengah minimal 1 tahun sebelum pendaftaran, serta tercatat aktif pada perguruan tinggi dalam negeri yang terdaftar di PDDIKTI jenjang D3, D4, S1, atau profesi.'
				},
				{
					index: '02',
					heading: 'Sinkronisasi Data Tanpa Pungutan',
					body: 'Tim verifikator Dinas Pendidikan memadankan data DTKS dan rekam akademik secara elektronik dalam batas waktu maksimal 14 hari kerja. Pendaftar yang belum memiliki perangkat dapat memanfaatkan posko bantu di SMA/SMK Negeri atau MPP Palu.'
				},
				{
					index: '03',
					heading: 'Evaluasi Berkala & Masa Sanggah',
					body: 'Penerima melaporkan indeks prestasi setiap akhir semester untuk perpanjangan otomatis. Apabila terjadi kekeliruan pemadanan data saat seleksi, tersedia ruang sanggah terbuka selama 5 hari kerja sebelum penetapan SK.'
				}
			],
			numberedTitle: 'Empat prinsip penyelenggaraan Beasiswa BERANI Cerdas',
			numberedIntro:
				'Standar tata kelola tertulis yang mengikat seluruh panitia seleksi dan unit verifikasi daerah.',
			numberedItems: [
				{
					number: '01',
					heading: 'Transparansi Kuota & Hasil Seleksi',
					paragraph:
						'Alokasi kuota per klaster kabupaten/kota dan daftar penerima yang lolos verifikasi diumumkan terbuka agar setiap pendaftar memahami posisi dan dasar keputusan seleksi.',
					tag: 'UU KIP No. 14/2008'
				},
				{
					number: '02',
					heading: 'Nol Pungutan & Penyaluran Non-Tunai',
					paragraph:
						'Dana bantuan ditransfer langsung dari Kas Daerah ke rekening resmi perguruan tinggi tanpa perantara tunai untuk memastikan bantuan tepat sasaran.',
					tag: 'Bebas Pungli · Rp 0'
				},
				{
					number: '03',
					heading: 'Afirmasi Wilayah 3T & Kepulauan',
					paragraph:
						'Pelajar dari kepulauan Banggai, Tojo Una-Una, dan kecamatan pegunungan memperoleh pendampingan unggah berkas serta porsi afirmasi terukur.',
					tag: '13 Kabupaten/Kota'
				},
				{
					number: '04',
					heading: 'Hak Sanggah & Pengawasan Independen',
					paragraph:
						'Setiap pendaftar berhak mengajukan klarifikasi berkas dalam masa sanggah resmi dan melaporkan kendala langsung ke Inspektorat Daerah melalui LaporSulteng.',
					tag: 'SLA 14 Hari Kerja'
				}
			],
			teamEyebrow: 'Tim Pengarah & Pelaksana Program',
			teamTitle: 'Jajaran pengelola dan verifikator Beasiswa BERANI Cerdas',
			rosterTitle: 'Susunan Pokja Verifikasi & Layanan Pendaftar',
			rosterUnitSummary:
				'Dinas Pendidikan Provinsi Sulawesi Tengah · Posko MPP Kota Palu & 13 Cabang Dinas',
			articleOffset: 2
		},
		'infrastruktur-konektivitas': {
			eyebrow: 'Uraian Kebijakan Infrastruktur · 2026',
			leadTitle:
				'Menjaga urat nadi distribusi pangan antara Pantai Barat dan Pantai Timur Sulawesi Tengah',
			leadIntro:
				'Preservasi Koridor Kebun Kopi, penyelesaian Jembatan IV Palu, dan rehabilitasi jaringan irigasi Gumbasa disusun dalam satu kerangka konektivitas terpadu untuk menurunkan biaya logistik antarkabupaten.',
			leadBody: [
				'Kondisi topografi Sulawesi Tengah yang memadukan jalur pegunungan curam, lembah aliran sungai, dan gugus kepulauan membuat keandalan jalan provinsi sangat menentukan stabilitas harga pangan di 26 pasar rakyat.',
				'Setiap paket pekerjaan fisik dilengkapi target serapan bulanan, dokumen DPA terbuka, serta jadwal pengaturan lalu lintas non-sibuk agar arus distribusi barang dan ambulans darurat tetap bergerak aman.'
			],
			legalBasis: 'DPA BMPR & Cikasda 2026 · Perda RTRW Provinsi',
			unit: 'Dinas BMPR & Dinas Cikasda Prov. Sulteng',
			twoColMuted: 'Pembangunan jalan dan irigasi berkelanjutan',
			twoColPrimary: 'memadukan ketahanan struktur lereng dengan pengawasan terbuka masyarakat.',
			twoColLeftTitle: 'Fokus Koridor Logistik & Sumber Daya Air',
			twoColLeft: [
				'Stabilisasi tebing pada Koridor Kebun Kopi sepanjang 48,6 km diprioritaskan bersamaan dengan pemasangan 14 titik sensor pergerakan tanah guna mengantisipasi curah hujan ekstrem.',
				'Pada sektor pangan, rehabilitasi 34 km saluran sekunder Irigasi Gumbasa memulihkan layanan pengairan bagi 8.180 hektare sawah produktif di Lembah Palu–Sigi.'
			],
			twoColRightTitle: 'Keterbukaan Tender & Respon Lapangan',
			twoColRight: [
				'Seluruh paket pengadaan dapat diperiksa nilai HPS, pemenang kontrak, dan progres realisasi fisiknya melalui menu Transparansi LPSE & APBD tanpa perlu akun.',
				'Untuk gangguan mendadak seperti longsor atau jalan berlubang, warga cukup melapor melalui LaporSulteng; sistem No Wrong Door otomatis menyalurkan laporan ke UPT wilayah berwenang.'
			],
			twoColTakeaway:
				'Realisasi sektor infrastruktur mencapai Rp 1,48 T (88,1%) dengan alat berat siaga 24 jam pada titik rawan longsor koridor utama.',
			sidebarTitle: 'Standar Pelaksanaan & Pengaturan Lalu Lintas',
			sidebarSections: [
				{
					index: '01',
					heading: 'Sistem Buka-Tutup Jam Non-Sibuk',
					body: 'Pekerjaan konstruksi berat di Koridor Kebun Kopi dijadwalkan hanya pada pukul 10:00–12:00 WITA. Ambulans, pemadam kebakaran, dan kendaraan logistik darurat tetap memperoleh prioritas lintasan penuh.'
				},
				{
					index: '02',
					heading: 'Kewenangan Lintas Ruas Jalan',
					body: 'Pemerintah Provinsi mengelola 1.648 km ruas jalan provinsi dan berkoordinasi aktif dengan BPJN (Jalan Nasional) serta Dinas PU 13 Kabupaten/Kota agar laporan warga tidak pernah tertahan batas kewenangan.'
				},
				{
					index: '03',
					heading: 'Audit Mutu & Uji Laik Fungsi',
					body: 'Setiap proyek jembatan dan jalan wajib melalui uji kepadatan, penerangan, serta pengujian beban bersama konsultan pengawas independen sebelum serah terima akhir.'
				}
			],
			numberedTitle: 'Empat pilar pengawasan infrastruktur Sulawesi Tengah',
			numberedIntro:
				'Komitmen keterbukaan data teknis dan keselamatan pengguna jalan pada setiap proyek daerah.',
			numberedItems: [
				{
					number: '01',
					heading: 'Keterbukaan Nilai Kontrak & Pemenang LPSE',
					paragraph:
						'Publik dapat mengakses rincian DPA, harga perkiraan sendiri, dan progres fisik bulanan langsung dari portal Transparansi APBD.',
					tag: 'LPSE Terbuka'
				},
				{
					number: '02',
					heading: 'Mitigasi Lereng & Peringatan Dini',
					paragraph:
						'Sensor curah hujan, drainase lereng, dan lampu tenaga surya dipasang pada tikungan kritis untuk menekan angka kecelakaan lalu lintas.',
					tag: 'Keselamatan Jalan'
				},
				{
					number: '03',
					heading: 'Tanggap Darurat Alat Berat 48 Jam',
					paragraph:
						'Posko alat berat gabungan BMPR dan BPBD bersiaga penuh guna memulihkan akses jalan apabila terjadi longsor atau banjir bandang.',
					tag: 'Siaga 112 · 24 Jam'
				},
				{
					number: '04',
					heading: 'Pelaporan Warga Berbasis Tiket Terbuka',
					paragraph:
						'Laporan kerusakan jalan provinsi yang masuk lewat LaporSulteng didisposisikan maksimal 3 hari kerja dan dipantau hingga selesai.',
					tag: 'No Wrong Door'
				}
			],
			teamEyebrow: 'Tim Teknis & Pengawasan Lapangan',
			teamTitle: 'Pimpinan koordinasi infrastruktur dan sumber daya air',
			rosterTitle: 'Koordinator UPT Wilayah & Pengawas Proyek',
			rosterUnitSummary:
				'Dinas Bina Marga & Penataan Ruang · Dinas Cikasda · Dinas Perhubungan Sulteng',
			articleOffset: 1
		},
		'umkm-ekonomi-kreatif': {
			eyebrow: 'Tinjauan Ekonomi Kerakyatan · 2026',
			leadTitle:
				'Mendorong produk wastra, kopi, dan olahan pesisir Sulawesi Tengah menembus e-Katalog dan ekspor',
			leadIntro:
				'Penguatan UMKM Sulawesi Tengah difokuskan pada pemangkasan hambatan administratif: legalitas NIB gratis dalam sehari, pendampingan sertifikasi Halal, serta verifikasi KUR elektronik maksimal 3 hari kerja.',
			leadBody: [
				'Potensi komoditas unggulan Sulawesi Tengah — mulai dari Tenun Sutra Donggala motif Bomba, Arabika Dataran Napu, Kakao Fermentasi Poso, hingga olahan rumput laut Banggai — memiliki daya saing tinggi apabila didukung standar pelabelan dan permodalan cepat.',
				'Melalui sinergi Diskop UKM, DPMPTSP, dan perbankan penyalur daerah, sebanyak 25.000 pelaku UMKM ditargetkan terintegrasi dalam basis data tunggal sehingga kurasi produk masuk ke belanja pengadaan 49 OPD berlangsung objektif.'
			],
			legalBasis: 'Perda Pemberdayaan KUKM · Program BERANI Makmur',
			unit: 'Dinas Koperasi & UKM · DPMPTSP Sulteng',
			twoColMuted: 'Legalitas cepat dan akses pasar terukur',
			twoColPrimary: 'membantu usaha mikro lokal naik kelas tanpa terbebani biaya konsultasi.',
			twoColLeftTitle: 'Pemangkasan Birokrasi Perizinan & KUR',
			twoColLeft: [
				'Usaha perorangan mikro cukup membawa KTP-el untuk memperoleh NIB risiko rendah melalui Klinik OSS di Mal Pelayanan Publik atau layanan jemput bola kecamatan.',
				'Integrasi data NIB dengan catatan omzet 3 bulan terakhir memangkas durasi verifikasi rekomendasi KUR dari 14 hari menjadi 3 hari kerja.'
			],
			twoColRightTitle: 'Kurasi Mutu & Serapan Belanja Daerah',
			twoColRight: [
				'Balai Pelatihan KUKM menyediakan layanan evaluasi kemasan, foto produk standar katalog, serta uji mutu pangan bekerja sama dengan laboratorium daerah.',
				'Produk yang lulus kurasi memperoleh ruang tampil pada Direktori UMKM Sulawesi Tengah dan etalase e-Katalog Lokal untuk pengadaan resmi instansi.'
			],
			twoColTakeaway:
				'Seluruh pendampingan penerbitan NIB, sertifikasi Halal self-declare, dan kurasi e-Katalog Lokal difasilitasi gratis (Rp 0).',
			sidebarTitle: 'Pedoman Layanan Klinik KUKM & Kurasi Produk',
			sidebarSections: [
				{
					index: '01',
					heading: 'Pendampingan KBLI & NIB Sehari Jadi',
					body: 'Petugas DPMPTSP membantu pelaku usaha memilih kode KBLI 5 digit yang tepat agar NIB langsung aktif dan dapat digunakan untuk pembukaan rekening usaha maupun pengajuan KUR.'
				},
				{
					index: '02',
					heading: 'Standarisasi PIRT, Halal & Indikasi Geografis',
					body: 'Pelaku usaha pangan dan wastra tradisional memperoleh kuota fasilitasi sertifikasi Halal self-declare serta perlindungan kekayaan intelektual komunal untuk menjaga keaslian produk daerah.'
				},
				{
					index: '03',
					heading: 'Akses Pameran & Temu Mitra Bisnis',
					body: 'Secara berkala Pemerintah Provinsi menggelar temu dagang yang mempertemukan koperasi binaan dengan jaringan ritel modern, eksportir, dan lembaga pembiayaan.'
				}
			],
			numberedTitle: 'Empat jaminan layanan pendampingan UMKM Sulawesi Tengah',
			numberedIntro:
				'Komitmen pelayanan terpadu bagi koperasi, perajin, petani pengolah, dan pelaku usaha mikro.',
			numberedItems: [
				{
					number: '01',
					heading: 'NIB Risiko Rendah Terbit 1 Hari Kerja',
					paragraph:
						'Penerbitan legalitas dasar berusaha dilakukan secara elektronik tanpa biaya melalui portal OSS RBA atau loket pendampingan MPP.',
					tag: 'DPMPTSP · Rp 0'
				},
				{
					number: '02',
					heading: 'Rekomendasi KUR Elektronik 3 Hari Kerja',
					paragraph:
						'Verifikasi kelayakan berbasis data NIB dan catatan omzet sederhana mempercepat akses modal kerja berbunga ringan.',
					tag: '550 Koperasi Aktif'
				},
				{
					number: '03',
					heading: 'Fasilitasi Kemasan & Sertifikasi Halal',
					paragraph:
						'Produk kuliner dan perkebunan didampingi memenuhi syarat PIRT, uji laboratorium pangan, serta label kemasan layak ekspor.',
					tag: 'Klinik KUKM'
				},
				{
					number: '04',
					heading: 'Prioritas Serapan e-Katalog Lokal',
					paragraph:
						'Produk UMKM terkurasi diprioritaskan dalam pengadaan konsumsi, cenderamata, dan kebutuhan operasional 49 OPD Provinsi.',
					tag: '25.000 UMKM'
				}
			],
			teamEyebrow: 'Tim Kurasi & Pendampingan KUKM',
			teamTitle: 'Pimpinan pemberdayaan ekonomi dan fasilitator klinik usaha',
			rosterTitle: 'Tim Kurator Produk, OSS & Pembiayaan Daerah',
			rosterUnitSummary: 'Dinas Koperasi & UKM · DPMPTSP · UPT Balai Pelatihan KUKM Palu',
			articleOffset: 0
		},
		'kesehatan-siaga-darurat': {
			eyebrow: 'Maklumat Kesehatan & Kesiapsiagaan · 2026',
			leadTitle:
				'Menjamin pertolongan gawat darurat dan informasi bencana tanpa hambatan administrasi',
			leadIntro:
				'Sinergi RSUD Undata Palu, RSUD Madani, layanan ambulans PSC 119, dan Call Center Darurat 112 memastikan setiap warga Sulawesi Tengah memperoleh respon cepat dalam kondisi krisis medis maupun bencana alam.',
			leadBody: [
				'Melalui program BERANI Sehat, cakupan jaminan kesehatan daerah telah menjangkau 98,4 persen penduduk Sulawesi Tengah. Pasien gawat darurat dilayani segera di IGD tanpa permintaan uang muka sembari petugas membantu verifikasi kepesertaan berbasis KTP domisili.',
				'Di bidang kebencanaan, BPBD Provinsi mempublikasikan peta jalur evakuasi banjir Sungai Palu–Gumbasa dan titik kumpul gempa sebagai Informasi Serta-Merta yang dapat diunduh kapan saja tanpa login.'
			],
			legalBasis: 'UU KIP Pasal 10 · Program BERANI Sehat 2026',
			unit: 'Dinas Kesehatan, RSUD Undata & BPBD Sulteng',
			twoColMuted: 'Keselamatan warga adalah standar utama',
			twoColPrimary: 'melalui respon medis 24 jam dan jalur peringatan dini bencana terbuka.',
			twoColLeftTitle: 'Layanan Rumah Sakit Provinsi & UHC',
			twoColLeft: [
				'RSUD Undata Palu sebagai rumah sakit rujukan kelas B pendidikan terus memperkuat layanan spesialis, ketersediaan ruang rawat inap, serta sistem antrean poli daring.',
				'Warga yang membutuhkan aktivasi kepesertaan JKN atau rujukan terencana dapat berkonsultasi langsung pada loket pendampingan pasien di rumah sakit maupun Puskesmas domisili.'
			],
			twoColRightTitle: 'Protokol Siaga Bencana 112 & PSC 119',
			twoColRight: [
				'Nomor panggilan darurat 112 dan medis 119 beroperasi penuh 24 jam bebas pulsa dari seluruh operator seluler untuk koordinasi ambulans, penyelamatan banjir, hingga evakuasi longsor.',
				'Seluruh dokumen prosedur evakuasi tersedia terbuka agar keluarga dan sekolah dapat menyiapkan rencana darurat secara mandiri.'
			],
			twoColTakeaway:
				'Dalam keadaan mengancam nyawa, segera hubungi Call Center 112 atau Ambulans PSC 119 — seluruh layanan darurat dan IGD peserta JKN/BERANI Sehat gratis (Rp 0).',
			sidebarTitle: 'Hak Pasien & Protokol Tanggap Cepat',
			sidebarSections: [
				{
					index: '01',
					heading: 'Penanganan IGD Tanpa Penolakan',
					body: 'Setiap pasien gawat darurat wajib menerima stabilisasi medis segera di IGD RSUD Undata atau RSUD Madani. Kelengkapan administrasi rujukan atau kepesertaan diproses menyusul bersama keluarga pasien.'
				},
				{
					index: '02',
					heading: 'Rujukan Berjenjang Rawat Jalan',
					body: 'Untuk pemeriksaan spesialis non-darurat, pasien membawa surat rujukan elektronik dari Puskesmas/FKTP guna memperoleh kepastian jadwal dokter dan memperpendek waktu tunggu loket.'
				},
				{
					index: '03',
					heading: 'Informasi Serta-Merta Kebencanaan',
					body: 'Peringatan dini debit Sungai Palu–Gumbasa, jalur evakuasi, dan lokasi posko pengungsian dipublikasikan real-time oleh BPBD melalui portal resmi dan layanan 112.'
				}
			],
			numberedTitle: 'Empat standar perlindungan kesehatan & darurat warga',
			numberedIntro:
				'Maklumat layanan dasar yang wajib dipenuhi rumah sakit provinsi dan posko kebencanaan.',
			numberedItems: [
				{
					number: '01',
					heading: 'Siaga 24 Jam Bebas Pulsa (112 & 119)',
					paragraph:
						'Operator terlatih menghubungkan laporan warga langsung dengan unit ambulans terdekat, tim SAR BPBD, serta posko kesehatan kabupaten/kota.',
					tag: '24 Jam / 7 Hari'
				},
				{
					number: '02',
					heading: 'Cakupan Jaminan BERANI Sehat 98,4%',
					paragraph:
						'Penduduk ber-KTP Sulawesi Tengah memperoleh perlindungan layanan kesehatan dasar dan rujukan rumah sakit provinsi tanpa biaya tambahan.',
					tag: 'UHC Sulawesi Tengah'
				},
				{
					number: '03',
					heading: 'Transparansi Jadwal Dokter & Ruang Rawat',
					paragraph:
						'Informasi poli spesialis dan prosedur rujukan disediakan terbuka agar warga dari kabupaten jauh dapat merencanakan kunjungan dengan pasti.',
					tag: 'RSUD Undata & Madani'
				},
				{
					number: '04',
					heading: 'Kanal Pengaduan Mutu Layanan Cepat',
					paragraph:
						'Keluhan mengenai penolakan layanan atau antrean obat ditindaklanjuti langsung oleh tim pengawas mutu rumah sakit dan LaporSulteng.',
					tag: 'Respon 1×24 Jam'
				}
			],
			teamEyebrow: 'Tim Pimpinan Kesehatan & Tanggap Darurat',
			teamTitle: 'Penanggung jawab layanan medis dan komando siaga 112',
			rosterTitle: 'Susunan Tim Koordinasi RSUD, Dinkes & BPBD',
			rosterUnitSummary: 'RSUD Undata Palu · Dinas Kesehatan · BPBD & PSC 119 Sulawesi Tengah',
			articleOffset: 3
		}
	};

	const cfg = byTopic[topicId] ?? byTopic['beasiswa-berani-cerdas']!;

	// Rotate shared articles cleanly so each topic highlights its most relevant lead stories
	const rotatedArticles: BlockNewsArticleItem[] = SHARED_ARTICLES.map(
		(_, idx) => SHARED_ARTICLES[(idx + cfg.articleOffset) % SHARED_ARTICLES.length]!
	);
	const popularSorted: BlockNewsArticleItem[] = [...SHARED_ARTICLES].sort((a, b) => {
		const numA = parseInt(a.viewsLabel.replace(/\D/g, ''), 10) || 0;
		const numB = parseInt(b.viewsLabel.replace(/\D/g, ''), 10) || 0;
		return numB - numA;
	});

	const portraitMembers: TeamMemberProfile[] = [
		{
			id: `${topicId}-tm-1`,
			name: 'Dr. H. Anwar Hafid, M.Si.',
			role: 'Gubernur Provinsi Sulawesi Tengah',
			unit: 'Pengarah Kebijakan Provinsi',
			bio: 'Memimpin sinkronisasi program prioritas daerah BERANI Cerdas, Sehat, Lancar, dan Makmur lintas 13 kabupaten/kota.',
			focusArea: 'Tata Kelola & RPJMD 2025–2030',
			contact: 'Kantor Gubernur · Jl. Sam Ratulangi 101',
			portrait: GOV_IMAGES.profileGovernor,
			portraitAlt: 'Potret resmi Gubernur Provinsi Sulawesi Tengah',
			initials: 'AH'
		},
		{
			id: `${topicId}-tm-2`,
			name: 'dr. Reny A. Lamadjido, Sp.PK., M.Kes.',
			role: 'Wakil Gubernur Sulawesi Tengah',
			unit: 'Koordinator Layanan Dasar & Kesehatan',
			bio: 'Mengawal peningkatan mutu layanan rumah sakit provinsi, pendidikan merata, dan pengawasan standar pelayanan publik.',
			focusArea: 'Kesehatan, Pendidikan & Sosial',
			contact: 'Kantor Gubernur · (0451) 421111',
			portrait: GOV_IMAGES.profileViceGovernor,
			portraitAlt: 'Potret resmi Wakil Gubernur Provinsi Sulawesi Tengah',
			initials: 'RL'
		},
		{
			id: `${topicId}-tm-3`,
			name: 'Ir. H. Syaifullah Djafar, M.Si.',
			role: 'Koordinator Teknis & Infrastruktur',
			unit: 'Pokja Perencanaan & Pengawasan Lapangan',
			bio: 'Mengkoordinasikan evaluasi progres fisik koridor logistik, tata ruang, dan kepatuhan jadwal serapan anggaran proyek strategis.',
			focusArea: 'Infrastruktur & Pengawasan Fisik',
			contact: 'Gedung Pogombo · Palu',
			portrait: GOV_IMAGES.kegiatanField,
			portraitAlt:
				'Tim teknis Pemerintah Provinsi Sulawesi Tengah meninjau proyek infrastruktur lapangan',
			initials: 'SD'
		},
		{
			id: `${topicId}-tm-4`,
			name: 'Dra. Hj. Novalina, M.M.',
			role: 'Koordinator Layanan Publik & SPBE',
			unit: 'Sekretariat Daerah & MPP Kota Palu',
			bio: 'Memastikan integrasi loket Mal Pelayanan Publik, keterbukaan informasi PPID, dan kepastian SLA pengaduan warga LaporSulteng.',
			focusArea: 'SPBE, PPID & Mal Pelayanan Publik',
			contact: 'ppid@sultengprov.go.id',
			portrait: GOV_IMAGES.kegiatanMpp,
			portraitAlt: 'Tim pelayanan publik terpadu di Mal Pelayanan Publik Kota Palu',
			initials: 'NV'
		}
	];

	const rosterMembers: TeamMemberProfile[] = [
		{
			id: `${topicId}-rs-1`,
			name: 'Drs. Yudiawati V. Windarrusliana',
			role: 'Ketua Pokja Verifikasi & Data',
			unit: 'Bidang Pelayanan Terpadu & Satu Data',
			bio: 'Mengawal akurasi pemadanan data lintas instansi, publikasi dataset terbuka CSV, dan audit berkala layanan warga.',
			focusArea: 'Integrasi Data & Verifikasi',
			contact: 'satudata@sultengprov.go.id',
			initials: 'YV'
		},
		{
			id: `${topicId}-rs-2`,
			name: 'H. Fahrudin Yambas, S.Sos., M.Si.',
			role: 'Pejabat Pengelola Informasi (PPID Utama)',
			unit: 'Diskominfo Santik Prov. Sulawesi Tengah',
			bio: 'Bertanggung jawab atas layanan permohonan informasi publik 10 hari kerja serta publikasi dokumen berkala dan serta-merta.',
			focusArea: 'Keterbukaan Informasi · UU KIP',
			contact: 'ppid@sultengprov.go.id',
			initials: 'FY'
		},
		{
			id: `${topicId}-rs-3`,
			name: 'Dr. Ir. Christina Shandra Tobondo, M.T.',
			role: 'Koordinator Evaluasi Program & Anggaran',
			unit: 'Bappeda Provinsi Sulawesi Tengah',
			bio: 'Memantau keselarasan indikator kinerja APBD per sektor prioritas bersama 13 pemerintah kabupaten dan kota.',
			focusArea: 'Perencanaan & Realisasi APBD',
			contact: 'bappeda@sultengprov.go.id',
			initials: 'CS'
		},
		{
			id: `${topicId}-rs-4`,
			name: 'dr. I Komang Adi Sujendra, Sp.PD.',
			role: 'Koordinator Mutu Kesehatan & Rujukan',
			unit: 'Dinas Kesehatan & RSUD Undata Palu',
			bio: 'Menjamin standar respon IGD 24 jam, koordinasi ambulans PSC 119, dan kepastian aktivasi kepesertaan BERANI Sehat.',
			focusArea: 'Layanan Medis & PSC 119',
			contact: 'Hotline Medis 119 · RSUD Undata',
			initials: 'KA'
		},
		{
			id: `${topicId}-rs-5`,
			name: 'Sisliandy Ponulele, S.STP., M.Si.',
			role: 'Koordinator Penguatan UMKM & Koperasi',
			unit: 'Dinas Koperasi & UKM Prov. Sulteng',
			bio: 'Memfasilitasi kurasi produk lokal, percepatan verifikasi KUR 3 hari kerja, dan pendaftaran e-Katalog Pemerintah Daerah.',
			focusArea: 'Klinik KUKM & e-Katalog Lokal',
			contact: 'Klinik KUKM · (0451) 481204',
			initials: 'SP'
		},
		{
			id: `${topicId}-rs-6`,
			name: 'Moh. Natsir, S.H., M.H.',
			role: 'Pejabat Penghubung Pengaduan Warga',
			unit: 'Inspektorat Daerah · LaporSulteng',
			bio: 'Mengawasi disposisi pengaduan No Wrong Door maksimal 3 hari kerja serta perlindungan penuh pelapor mode anonim.',
			focusArea: 'Pengawasan & SP4N-LAPOR!',
			contact: 'LaporSulteng · Call Center 112',
			initials: 'MN'
		}
	];

	return {
		'text-editorial-lead': {
			id: `${topicId}-text-editorial-lead`,
			type: 'text-editorial-lead',
			eyebrow: cfg.eyebrow,
			title: cfg.leadTitle,
			lead: cfg.leadIntro,
			paragraphs: cfg.leadBody,
			metaItems: [
				{ label: 'Dasar Hukum', value: cfg.legalBasis },
				{ label: 'Unit Pengelola', value: cfg.unit },
				{ label: 'Pemutakhiran', value: 'Desember 2026' }
			],
			footnote:
				'Teks informasi resmi ini disusun untuk keterbukaan akses publik tanpa memerlukan pendaftaran akun.'
		},
		'text-two-column': {
			id: `${topicId}-text-two-column`,
			type: 'text-two-column',
			eyebrow: cfg.eyebrow,
			mutedHeadline: cfg.twoColMuted,
			primaryHeadline: cfg.twoColPrimary,
			leftColumnTitle: cfg.twoColLeftTitle,
			leftParagraphs: cfg.twoColLeft,
			rightColumnTitle: cfg.twoColRightTitle,
			rightParagraphs: cfg.twoColRight,
			takeawayLabel: 'Ringkasan Utama',
			takeawayText: cfg.twoColTakeaway
		},
		'text-sidebar-notes': {
			id: `${topicId}-text-sidebar-notes`,
			type: 'text-sidebar-notes',
			eyebrow: cfg.eyebrow,
			title: cfg.sidebarTitle,
			sections: cfg.sidebarSections,
			sidebarTitle: 'Catatan Referensi Resmi',
			notes: [
				{ label: 'Landasan', value: cfg.legalBasis },
				{ label: 'Instansi', value: cfg.unit },
				{ label: 'Cakupan', value: '13 Kabupaten/Kota Sulawesi Tengah' },
				{ label: 'Akses Warga', value: 'Terbuka · Gratis (Rp 0)' }
			]
		},
		'text-numbered-brief': {
			id: `${topicId}-text-numbered-brief`,
			type: 'text-numbered-brief',
			eyebrow: cfg.eyebrow,
			title: cfg.numberedTitle,
			intro: cfg.numberedIntro,
			items: cfg.numberedItems
		},
		'news-featured-split': {
			id: `${topicId}-news-featured-split`,
			type: 'news-featured-split',
			eyebrow: 'Kabar Terbaru · Pemerintah Provinsi Sulawesi Tengah',
			title: 'Berita & pengumuman resmi terkini daerah',
			subtitle:
				'Liputan langsung kegiatan perangkat daerah, pembaruan kebijakan, dan jadwal layanan publik.',
			modeLabel: 'Terbaru',
			featuredArticle: rotatedArticles[0]!,
			sideArticles: rotatedArticles.slice(1, 4),
			archiveRoute: '/berita'
		},
		'news-editorial-grid': {
			id: `${topicId}-news-editorial-grid`,
			type: 'news-editorial-grid',
			eyebrow: 'Buletin Daerah · Pembaruan Berkala',
			title: 'Pilihan berita, pelatihan, dan siaran pers terbaru',
			subtitle:
				'Klik artikel mana saja untuk membaca naskah lengkap atau buka arsip berita daerah.',
			modeLabel: 'Terbaru',
			articles: rotatedArticles.slice(0, 3),
			archiveRoute: '/berita'
		},
		'news-popular-ranked': {
			id: `${topicId}-news-popular-ranked`,
			type: 'news-popular-ranked',
			eyebrow: 'Terpopuler · Paling Banyak Dibaca Warga',
			title: 'Lima informasi & artikel daerah dengan kunjungan tertinggi',
			summary:
				'Peringkat pembacaan publik minggu ini yang mencerminkan layanan, pengumuman, dan informasi paling dibutuhkan masyarakat Sulawesi Tengah.',
			periodLabel: 'Rekap 7 Hari Terakhir · Des 2026',
			articles: popularSorted.slice(0, 5),
			archiveRoute: '/berita'
		},
		'news-compact-wire': {
			id: `${topicId}-news-compact-wire`,
			type: 'news-compact-wire',
			eyebrow: 'Arus Informasi Cepat · Terbaru & Populer',
			title: 'Ringkasan berita dan artikel resmi lintas perangkat daerah',
			recentArticles: rotatedArticles.slice(0, 6),
			popularArticles: popularSorted.slice(0, 6),
			archiveRoute: '/berita'
		},
		'team-portrait-grid': {
			id: `${topicId}-team-portrait-grid`,
			type: 'team-portrait-grid',
			eyebrow: cfg.teamEyebrow,
			title: cfg.teamTitle,
			subtitle:
				'Jajaran pimpinan dan koordinator utama yang bertanggung jawab atas pelaksanaan program serta layanan warga.',
			members: portraitMembers
		},
		'team-directory-roster': {
			id: `${topicId}-team-directory-roster`,
			type: 'team-directory-roster',
			eyebrow: 'Direktori Personel & Narahubung Resmi',
			title: cfg.rosterTitle,
			subtitle:
				'Daftar lengkap koordinator bidang dan pejabat penghubung untuk koordinasi lintas perangkat daerah.',
			unitSummary: cfg.rosterUnitSummary,
			members: rosterMembers
		}
	};
}

export const EXTRA_TOPIC_BLOCKS_BY_ID: Readonly<
	Record<string, Record<ExtraPageBlockType, ExtraPageBlock>>
> = {
	'beasiswa-berani-cerdas': buildExtraBlocksForTopic('beasiswa-berani-cerdas'),
	'infrastruktur-konektivitas': buildExtraBlocksForTopic('infrastruktur-konektivitas'),
	'umkm-ekonomi-kreatif': buildExtraBlocksForTopic('umkm-ekonomi-kreatif'),
	'kesehatan-siaga-darurat': buildExtraBlocksForTopic('kesehatan-siaga-darurat')
};
