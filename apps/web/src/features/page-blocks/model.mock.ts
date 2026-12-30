import { GOV_IMAGES } from '@/components/portal';
import type { PortalRoute } from '@/components/portal';
import {
	BlockNewsArticleItem,
	EXTRA_BLOCK_CATALOG_ENTRIES,
	EXTRA_TOPIC_BLOCKS_BY_ID,
	ExtraPageBlock,
	ExtraPageBlockType
} from './model.extra-mock';

export type { BlockNewsArticleItem, ExtraPageBlock, ExtraPageBlockType };

export type BasePageBlockType =
	| 'hero-split'
	| 'hero-editorial'
	| 'metric-strip'
	| 'split-feature'
	| 'card-grid'
	| 'process-steps'
	| 'data-table'
	| 'accordion-faq'
	| 'statement-quote'
	| 'document-list'
	| 'media-gallery'
	| 'cta-banner';

export type PageBlockType = BasePageBlockType | ExtraPageBlockType;

export type PageBlockCategory =
	| 'Semua Blok'
	| 'Pembuka'
	| 'Teks & Paragraf'
	| 'Berita & Artikel'
	| 'Tim & Organisasi'
	| 'Narasi & Media'
	| 'Data & Terstruktur'
	| 'Panduan & Aksi';

export const PAGE_BLOCK_CATEGORIES: readonly PageBlockCategory[] = [
	'Semua Blok',
	'Pembuka',
	'Teks & Paragraf',
	'Berita & Artikel',
	'Tim & Organisasi',
	'Narasi & Media',
	'Data & Terstruktur',
	'Panduan & Aksi'
] as const;

export interface BlockActionLink {
	label: string;
	targetRoute: PortalRoute;
}

export interface HeroSplitBlock {
	id: string;
	type: 'hero-split';
	eyebrow: string;
	indexLabel: string;
	mutedHeadline: string;
	primaryHeadline: string;
	description: string;
	highlights: Array<{ label: string; value: string }>;
	primaryAction: BlockActionLink;
	secondaryAction?: BlockActionLink;
	image?: string;
	imageAlt?: string;
}

export interface HeroEditorialBlock {
	id: string;
	type: 'hero-editorial';
	eyebrow: string;
	title: string;
	summary: string;
	image: string;
	imageAlt: string;
	facts: Array<{ label: string; value: string }>;
	primaryAction: BlockActionLink;
}

export interface MetricStripBlock {
	id: string;
	type: 'metric-strip';
	eyebrow: string;
	title: string;
	metrics: Array<{
		value: string;
		label: string;
		detail: string;
	}>;
}

export interface SplitFeatureBlock {
	id: string;
	type: 'split-feature';
	mediaPosition: 'left' | 'right';
	indexLabel: string;
	eyebrow: string;
	title: string;
	paragraphs: string[];
	bullets: string[];
	image: string;
	imageAlt: string;
	imageCaption: string;
	action?: BlockActionLink;
}

export interface CardGridBlock {
	id: string;
	type: 'card-grid';
	eyebrow: string;
	title: string;
	subtitle: string;
	columns: 3 | 4;
	cards: Array<{
		index: string;
		title: string;
		body: string;
		meta: string;
	}>;
}

export interface ProcessStepsBlock {
	id: string;
	type: 'process-steps';
	eyebrow: string;
	title: string;
	subtitle: string;
	steps: Array<{
		number: string;
		title: string;
		duration: string;
		description: string;
	}>;
}

export interface DataTableBlock {
	id: string;
	type: 'data-table';
	eyebrow: string;
	title: string;
	subtitle: string;
	columns: Array<{
		key: string;
		label: string;
		align?: 'left' | 'right' | 'center';
		numeric?: boolean;
	}>;
	rows: Array<Record<string, string>>;
	footerRow?: Record<string, string>;
	sourceNote: string;
	csvFilename: string;
}

export interface AccordionFaqBlock {
	id: string;
	type: 'accordion-faq';
	eyebrow: string;
	title: string;
	summary: string;
	contactNote: string;
	items: Array<{
		id: string;
		question: string;
		answer: string;
	}>;
}

export interface StatementQuoteBlock {
	id: string;
	type: 'statement-quote';
	eyebrow: string;
	quote: string;
	speaker: string;
	role: string;
	context: string;
	portrait?: string;
	portraitAlt?: string;
}

export interface DocumentListBlock {
	id: string;
	type: 'document-list';
	eyebrow: string;
	title: string;
	subtitle: string;
	documents: Array<{
		id: string;
		code: string;
		title: string;
		format: 'PDF' | 'CSV' | 'DOCX';
		sizeLabel: string;
		updatedAt: string;
		unit: string;
		summary: string;
		filename: string;
		content: string;
	}>;
}

export interface MediaGalleryBlock {
	id: string;
	type: 'media-gallery';
	eyebrow: string;
	title: string;
	subtitle: string;
	items: Array<{
		id: string;
		src: string;
		alt: string;
		title: string;
		caption: string;
		credit: string;
	}>;
}

export interface CtaBannerBlock {
	id: string;
	type: 'cta-banner';
	eyebrow: string;
	mutedHeadline: string;
	primaryHeadline: string;
	description: string;
	serviceMeta: string;
	primaryAction: BlockActionLink;
	secondaryAction?: BlockActionLink;
}

export type BasePageBlock =
	| HeroSplitBlock
	| HeroEditorialBlock
	| MetricStripBlock
	| SplitFeatureBlock
	| CardGridBlock
	| ProcessStepsBlock
	| DataTableBlock
	| AccordionFaqBlock
	| StatementQuoteBlock
	| DocumentListBlock
	| MediaGalleryBlock
	| CtaBannerBlock;

export type PageBlock = BasePageBlock | ExtraPageBlock;

export interface PageBlockCatalogEntry {
	type: PageBlockType;
	index: string;
	name: string;
	category: Exclude<PageBlockCategory, 'Semua Blok'>;
	role: 'hero' | 'body' | 'closing';
	summary: string;
	bestFor: string;
}

export const PAGE_BLOCK_CATALOG: readonly PageBlockCatalogEntry[] = [
	{
		type: 'hero-split',
		index: '01',
		name: 'Hero Split 12-Kolom',
		category: 'Pembuka',
		role: 'hero',
		summary:
			'Pembuka arsitektural 12 kolom dengan judul dua nada, ringkasan layanan, dan angka kunci.',
		bestFor: 'Halaman program resmi, panduan layanan, dan kebijakan daerah'
	},
	{
		type: 'hero-editorial',
		index: '02',
		name: 'Hero Editorial Visual Penuh',
		category: 'Pembuka',
		role: 'hero',
		summary:
			'Spanduk fotografi lanskap 16:9 dengan scrim kontras terukur dan 3 fakta ringkas di dasar.',
		bestFor: 'Halaman potensi wilayah, pariwisata, infrastruktur, dan kampanye publik'
	},
	{
		type: 'metric-strip',
		index: '03',
		name: 'Pita Metrik & Capaian',
		category: 'Data & Terstruktur',
		role: 'body',
		summary:
			'Deret 4 indikator kuantitatif presisi dengan angka tabular dan konteks cakupan waktu.',
		bestFor: 'Bukti capaian program, statistik wilayah, dan indikator kinerja'
	},
	{
		type: 'split-feature',
		index: '04',
		name: 'Split Narasi & Media',
		category: 'Narasi & Media',
		role: 'body',
		summary:
			'Komposisi editorial dua kolom sejajar berisi penjelasan mendalam, poin inti, dan foto.',
		bestFor: 'Penjelasan latar belakang kebijakan, profil kawasan, atau studi kasus'
	},
	{
		type: 'card-grid',
		index: '05',
		name: 'Kisi Kartu Informasi',
		category: 'Narasi & Media',
		role: 'body',
		summary:
			'Grid arsitektural 3 atau 4 kolom bernomor untuk memetakan pilar, manfaat, atau unit kerja.',
		bestFor: 'Daftar manfaat program, klasifikasi layanan, atau sektor prioritas'
	},
	{
		type: 'process-steps',
		index: '06',
		name: 'Alur Tahapan & Prosedur',
		category: 'Panduan & Aksi',
		role: 'body',
		summary: 'Urutan langkah kronologis bernomor 01–04 lengkap dengan estimasi waktu penyelesaian.',
		bestFor: 'Alur pendaftaran, prosedur perizinan, dan linimasa pelaksanaan'
	},
	{
		type: 'data-table',
		index: '07',
		name: 'Tabel Data & Ekspor CSV',
		category: 'Data & Terstruktur',
		role: 'body',
		summary:
			'Tabel perbandingan terstruktur dengan angka tabular, baris total, dan tombol unduh CSV.',
		bestFor: 'Alokasi kuota per kabupaten/kota, tarif resmi, dan matriks capaian'
	},
	{
		type: 'accordion-faq',
		index: '08',
		name: 'Tanya Jawab (Akordeon)',
		category: 'Panduan & Aksi',
		role: 'body',
		summary:
			'Daftar pertanyaan yang sering diajukan dalam format lipat interaktif yang mudah dipindai.',
		bestFor: 'Menjawab keraguan syarat, biaya, pengecualian, dan kontak bantuan'
	},
	{
		type: 'statement-quote',
		index: '09',
		name: 'Pernyataan & Kutipan Resmi',
		category: 'Narasi & Media',
		role: 'body',
		summary:
			'Ruang jeda tipografi berwibawa untuk kutipan pimpinan daerah atau dasar komitmen layanan.',
		bestFor: 'Menegaskan komitmen kebijakan dan memberi ritme visual di tengah halaman'
	},
	{
		type: 'document-list',
		index: '10',
		name: 'Daftar Dokumen & Unduhan',
		category: 'Data & Terstruktur',
		role: 'body',
		summary:
			'Arsip berkas resmi siap unduh tanpa login lengkap dengan kode, ukuran, dan ringkasan isi.',
		bestFor: 'Juknis PDF, formulir pendaftaran, Pergub, dan dataset pendukung'
	},
	{
		type: 'media-gallery',
		index: '11',
		name: 'Galeri Foto Dokumentasi',
		category: 'Narasi & Media',
		role: 'body',
		summary:
			'Mosaik 4 foto dokumentasi kegiatan dengan pratinjau lightbox resolusi penuh dan kredit.',
		bestFor: 'Bukti visual lapangan, dokumentasi fasilitas, dan kegiatan warga'
	},
	{
		type: 'cta-banner',
		index: '12',
		name: 'Pita Aksi & Kanal Layanan',
		category: 'Panduan & Aksi',
		role: 'closing',
		summary:
			'Penutup halaman dengan ajakan tindak lanjut langsung, jam layanan, dan tautan kanal resmi.',
		bestFor: 'Mengarahkan pembaca ke pendaftaran layanan, PPID, atau posko pengaduan'
	},
	...EXTRA_BLOCK_CATALOG_ENTRIES
] as const;

export interface InformativeTopicPack {
	id: string;
	label: string;
	eyebrow: string;
	summary: string;
	blocks: Record<PageBlockType, PageBlock>;
}

interface BaseInformativeTopicPack {
	id: string;
	label: string;
	eyebrow: string;
	summary: string;
	blocks: Record<BasePageBlockType, BasePageBlock>;
}

const PORTAL_PHOTOS = {
	civicHall: GOV_IMAGES.civicHall,
	umkmSummit: GOV_IMAGES.umkmSummit,
	infrastructure: GOV_IMAGES.infrastructure,
	umkmTenun: GOV_IMAGES.umkmTenun,
	umkmCoffee: GOV_IMAGES.umkmCoffee,
	governor: GOV_IMAGES.profileGovernor,
	viceGovernor: GOV_IMAGES.profileViceGovernor,
	fieldInspection: GOV_IMAGES.kegiatanField,
	mppService: GOV_IMAGES.kegiatanMpp,
	festival: GOV_IMAGES.kegiatanFestival
} as const;

const BASE_INFORMATIVE_TOPIC_PACKS: readonly BaseInformativeTopicPack[] = [
	{
		id: 'beasiswa-berani-cerdas',
		label: 'Beasiswa BERANI Cerdas 2026',
		eyebrow: 'Program Prioritas Pendidikan · Disdik Sulawesi Tengah',
		summary:
			'Panduan lengkap syarat, kuota 13 kabupaten/kota, alur verifikasi, dan dokumen Beasiswa BERANI Cerdas.',
		blocks: {
			'hero-split': {
				id: 't1-hero-split',
				type: 'hero-split',
				eyebrow: 'Program Pendidikan · RPJMD 2025–2030',
				indexLabel: 'Halaman Informasi · BERANI Cerdas',
				mutedHeadline: 'Akses kuliah merata untuk putra-putri daerah.',
				primaryHeadline: 'Beasiswa BERANI Cerdas Sulawesi Tengah 2026 terbuka tanpa pungutan.',
				description:
					'Bantuan biaya UKT dan dukungan riset bagi mahasiswa berdomisili di 13 kabupaten/kota Sulawesi Tengah yang menempuh jenjang D3, D4, S1, dan profesi pada perguruan tinggi terakreditasi.',
				highlights: [
					{ label: 'Biaya Pendaftaran', value: 'Gratis (Rp 0)' },
					{ label: 'Batas Verifikasi', value: '14 Hari Kerja' },
					{ label: 'Cakupan Wilayah', value: '13 Kab/Kota' }
				],
				primaryAction: { label: 'Lihat Layanan Pendidikan', targetRoute: '/layanan' },
				secondaryAction: { label: 'Ajukan Pertanyaan PPID', targetRoute: '/ppid' },
				image: PORTAL_PHOTOS.civicHall,
				imageAlt:
					'Kompleks Kantor Gubernur Provinsi Sulawesi Tengah tempat koordinasi program Beasiswa BERANI Cerdas'
			},
			'hero-editorial': {
				id: 't1-hero-editorial',
				type: 'hero-editorial',
				eyebrow: 'Pendidikan Tinggi & Vokasi · Sulawesi Tengah 2026',
				title: 'Mendorong 12.500 Mahasiswa Sulawesi Tengah Lulus Tepat Waktu',
				summary:
					'Program bantuan pendidikan berbasis afirmasi ekonomi dan prestasi akademik yang disalurkan langsung ke rekening perguruan tinggi secara transparan.',
				image: PORTAL_PHOTOS.umkmSummit,
				imageAlt: 'Forum sosialisasi program pendidikan dan beasiswa daerah di auditorium Palu',
				facts: [
					{ label: 'Penerima 2026', value: '12.500 Mahasiswa' },
					{ label: 'Alokasi APBD', value: 'Rp 186 Miliar' },
					{ label: 'Kanal Bantuan', value: 'Daring & MPP Palu' }
				],
				primaryAction: { label: 'Buka Panduan Layanan', targetRoute: '/layanan' }
			},
			'metric-strip': {
				id: 't1-metric-strip',
				type: 'metric-strip',
				eyebrow: 'Capaian Terukur · Tahun Anggaran 2026',
				title: 'Indikator Penyaluran Beasiswa BERANI Cerdas',
				metrics: [
					{
						value: '12.500',
						label: 'Kuota Penerima Aktif',
						detail: 'Tersebar di seluruh 13 kabupaten/kota'
					},
					{
						value: 'Rp 186 M',
						label: 'Pagu APBD Pendidikan',
						detail: 'Penyaluran non-tunai langsung ke kampus'
					},
					{
						value: '94,2%',
						label: 'Serapan Semester Ganjil',
						detail: 'Diaudit berkala Inspektorat Daerah'
					},
					{
						value: '0%',
						label: 'Potongan Administrasi',
						detail: 'Bebas pungli, diawasi LaporSulteng'
					}
				]
			},
			'split-feature': {
				id: 't1-split-feature',
				type: 'split-feature',
				mediaPosition: 'right',
				indexLabel: '01.',
				eyebrow: 'Skema Bantuan & Prioritas',
				title: 'Dua jalur seleksi yang adil bagi keluarga prasejahtera dan berprestasi',
				paragraphs: [
					'Pemerintah Provinsi Sulawesi Tengah merancang skema BERANI Cerdas agar tidak ada mahasiswa berprestasi dari keluarga kurang mampu yang terhenti kuliahnya karena kendala Uang Kuliah Tunggal (UKT).',
					'Verifikasi data kependudukan dan DTKS disinkronkan secara otomatis sehingga pendaftar cukup mengunggah kartu keluarga, kartu hasil studi terakhir, dan surat aktif kuliah.'
				],
				bullets: [
					'Jalur Afirmasi Keluarga Prasejahtera (prioritas porsi 60% kuota provinsi).',
					'Jalur Prestasi Akademik, Riset Terapan, dan Kejuaraan Nasional (40% kuota).',
					'Posko pendampingan unggah berkas tersedia di setiap SMA/SMK Negeri dan MPP.'
				],
				image: PORTAL_PHOTOS.mppService,
				imageAlt:
					'Petugas posko bantuan verifikasi berkas layanan publik di Mal Pelayanan Publik Kota Palu',
				imageCaption:
					'Posko bantuan verifikasi berkas tatap muka di Mal Pelayanan Publik Kota Palu melayani pendaftar tanpa perangkat pribadi.',
				action: { label: 'Cek Daftar Layanan', targetRoute: '/layanan' }
			},
			'card-grid': {
				id: 't1-card-grid',
				type: 'card-grid',
				eyebrow: 'Komponen Manfaat · Semester 2026/2027',
				title: 'Empat klaster dukungan program pendidikan daerah',
				subtitle:
					'Setiap klaster memiliki kriteria verifikasi terbuka dan jadwal pencairan terukur.',
				columns: 4,
				cards: [
					{
						index: '01',
						title: 'Bantuan UKT Penuh',
						body: 'Pembiayaan uang kuliah tunggal langsung ke perguruan tinggi negeri maupun swasta terakreditasi B/Baik Sekali.',
						meta: 'Maks. Rp 4,5 Jt / Semester'
					},
					{
						index: '02',
						title: 'Hibah Skripsi & Riset',
						body: 'Dukungan biaya penelitian akhir bagi mahasiswa semester akhir dengan topik pembangunan daerah Sulawesi Tengah.',
						meta: 'Sekali Cair · Rp 5 Jt'
					},
					{
						index: '03',
						title: 'Vokasi & Sertifikasi BNSP',
						body: 'Pelatihan keterampilan siap kerja bersama UPT BLK Palu lengkap dengan uji sertifikasi kompetensi nasional.',
						meta: 'Gratis · 18–30 Hari'
					},
					{
						index: '04',
						title: 'Afirmasi Daerah 3T',
						body: 'Kuota khusus bagi pelajar dari kepulauan Banggai, Tojo Una-Una, dan wilayah pegunungan terpencil.',
						meta: 'Verifikasi Berbasis KK'
					}
				]
			},
			'process-steps': {
				id: 't1-process-steps',
				type: 'process-steps',
				eyebrow: 'Prosedur Resmi · Tanpa Perantara',
				title: 'Empat langkah pengajuan Beasiswa BERANI Cerdas',
				subtitle:
					'Seluruh proses dapat dipantau terbuka menggunakan nomor registrasi tanpa login berulang.',
				steps: [
					{
						number: '01',
						title: 'Siapkan Dokumen Dasar',
						duration: 'Hari ke-1',
						description:
							'KTP-el atau Kartu Keluarga domisili Sulawesi Tengah minimal 1 tahun, KHS terakhir, serta surat aktif kuliah.'
					},
					{
						number: '02',
						title: 'Unggah & Pilih Jalur',
						duration: '15 Menit',
						description:
							'Isi formulir elektronik melalui portal resmi atau datang ke loket bantu di MPP Kota Palu dan cabang dinas.'
					},
					{
						number: '03',
						title: 'Verifikasi Faktual & Kampus',
						duration: 'Maks. 14 Hari Kerja',
						description:
							'Tim Dinas Pendidikan memadankan data PDDIKTI, status DTKS, dan validasi nominal UKT dengan pihak kampus.'
					},
					{
						number: '04',
						title: 'Pengumuman & Pencairan',
						duration: 'Terjadwal per Semester',
						description:
							'Daftar penerima diumumkan terbuka pada portal; dana ditransfer langsung ke rekening resmi perguruan tinggi.'
					}
				]
			},
			'data-table': {
				id: 't1-data-table',
				type: 'data-table',
				eyebrow: 'Alokasi Kuota · Pemutakhiran 2026',
				title: 'Distribusi kuota Beasiswa BERANI Cerdas per klaster wilayah',
				subtitle:
					'Penetapan proporsional berdasarkan jumlah mahasiswa aktif dan indeks afirmasi wilayah.',
				columns: [
					{ key: 'klaster', label: 'Klaster Kabupaten/Kota', align: 'left' },
					{ key: 'afirmasi', label: 'Kuota Afirmasi', align: 'right', numeric: true },
					{ key: 'prestasi', label: 'Kuota Prestasi', align: 'right', numeric: true },
					{ key: 'anggaran', label: 'Alokasi (Rp M)', align: 'right', numeric: true }
				],
				rows: [
					{
						klaster: 'Kota Palu, Sigi & Donggala',
						afirmasi: '2.450',
						prestasi: '1.750',
						anggaran: '62,4'
					},
					{
						klaster: 'Parigi Moutong & Poso',
						afirmasi: '1.820',
						prestasi: '1.180',
						anggaran: '44,8'
					},
					{
						klaster: 'Banggai, Bangkep & Banggai Laut',
						afirmasi: '1.680',
						prestasi: '1.020',
						anggaran: '40,2'
					},
					{
						klaster: 'Morowali, Morut, Tolitoli, Buol & Touna',
						afirmasi: '1.550',
						prestasi: '1.050',
						anggaran: '38,6'
					}
				],
				footerRow: {
					klaster: 'Total Provinsi Sulawesi Tengah (13 Kab/Kota)',
					afirmasi: '7.500',
					prestasi: '5.000',
					anggaran: '186,0'
				},
				sourceNote:
					'Sumber: Dinas Pendidikan Provinsi Sulawesi Tengah · Keputusan Gubernur Tahun 2026.',
				csvFilename: 'kuota-beasiswa-berani-cerdas-2026.csv'
			},
			'accordion-faq': {
				id: 't1-accordion-faq',
				type: 'accordion-faq',
				eyebrow: 'Tanya Jawab Resmi',
				title: 'Pertanyaan yang paling sering diajukan pendaftar',
				summary:
					'Jawaban ringkas mengenai syarat domisili, akreditasi kampus, dan mekanisme sanggah bila terjadi kendala berkas.',
				contactNote:
					'Butuh bantuan langsung? Hubungi Posko Disdik Sulteng atau kirim tiket di kanal PPID.',
				items: [
					{
						id: 'faq-bc-1',
						question:
							'Apakah mahasiswa yang berkuliah di luar Provinsi Sulawesi Tengah boleh mendaftar?',
						answer:
							'Boleh. Syarat utamanya adalah memiliki KTP-el dan Kartu Keluarga Provinsi Sulawesi Tengah minimal 1 tahun serta berkuliah di perguruan tinggi dalam negeri yang terdaftar resmi di PDDIKTI.'
					},
					{
						id: 'faq-bc-2',
						question:
							'Apakah penerima KIP Kuliah dari pemerintah pusat dapat menerima bantuan ganda?',
						answer:
							'Untuk menjaga pemerataan anggaran, bantuan UKT penuh tidak dapat diterima ganda dengan KIP Kuliah penuh. Namun mahasiswa tetap dapat mendaftar pada klaster hibah riset skripsi atau pelatihan sertifikasi BNSP.'
					},
					{
						id: 'faq-bc-3',
						question:
							'Bagaimana jika keluarga belum terdaftar di DTKS namun sedang mengalami kesulitan ekonomi?',
						answer:
							'Pendaftar dapat melampirkan Surat Keterangan Tidak Mampu (SKTM) dari kelurahan/desa beserta berita acara verifikasi lapangan untuk diproses dalam jalur afirmasi khusus.'
					},
					{
						id: 'faq-bc-4',
						question: 'Apakah ada biaya formulir atau jasa pengurusan dari pihak ketiga?',
						answer:
							'Tidak ada sama sekali (Rp 0). Segala bentuk permintaan imbalan atau pungutan liar wajib segera dilaporkan secara anonim melalui kanal LaporSulteng.'
					}
				]
			},
			'statement-quote': {
				id: 't1-statement-quote',
				type: 'statement-quote',
				eyebrow: 'Komitmen Pelayanan Pendidikan',
				quote:
					'Pendidikan tinggi adalah jalan tercepat memutus ketimpangan antarwilayah. Setiap mahasiswa Sulawesi Tengah yang gigih belajar berhak mendapat dukungan yang transparan dan bebas pungutan.',
				speaker: 'Dr. H. Anwar Hafid, M.Si.',
				role: 'Gubernur Provinsi Sulawesi Tengah',
				context: 'Peluncuran Gelombang II Beasiswa BERANI Cerdas · Palu 2026',
				portrait: PORTAL_PHOTOS.governor,
				portraitAlt: 'Potret resmi Gubernur Provinsi Sulawesi Tengah'
			},
			'document-list': {
				id: 't1-document-list',
				type: 'document-list',
				eyebrow: 'Arsip Petunjuk Teknis · Bebas Akses',
				title: 'Dokumen resmi & templat formulir Beasiswa BERANI Cerdas',
				subtitle: 'Unduh langsung dalam format terbuka tanpa perlu membuat akun.',
				documents: [
					{
						id: 'doc-bc-1',
						code: 'JUKNIS-BC-2026-01',
						title: 'Petunjuk Teknis Pendaftaran & Kriteria Seleksi BERANI Cerdas 2026',
						format: 'PDF',
						sizeLabel: '1,9 MB',
						updatedAt: '18 Des 2026',
						unit: 'Dinas Pendidikan Prov. Sulawesi Tengah',
						summary:
							'Memuat daftar lengkap dokumen syarat, bobot penilaian jalur afirmasi/prestasi, dan jadwal sanggah.',
						filename: 'JUKNIS-BC-2026-01-Beasiswa-Sulteng.txt',
						content:
							'PETUNJUK TEKNIS BEASISWA BERANI CERDAS 2026\nProvinsi Sulawesi Tengah\nBiaya: Rp 0 (Gratis)\nSLA Verifikasi: Maksimal 14 Hari Kerja\n'
					},
					{
						id: 'doc-bc-2',
						code: 'FORM-BC-2026-02',
						title: 'Format Surat Pernyataan Keaslian Dokumen & Tidak Menerima Beasiswa Ganda',
						format: 'DOCX',
						sizeLabel: '420 KB',
						updatedAt: '18 Des 2026',
						unit: 'Bidang Pembinaan Pendidikan Tinggi',
						summary:
							'Templat surat pernyataan bermaterai siap isi bagi calon penerima baru maupun perpanjangan semester.',
						filename: 'FORM-BC-2026-02-Surat-Pernyataan.txt',
						content:
							'SURAT PERNYATAAN CALON PENERIMA BEASISWA BERANI CERDAS\nSaya menyatakan seluruh berkas KHS, KK, dan surat aktif kuliah adalah benar.\n'
					},
					{
						id: 'doc-bc-3',
						code: 'DATA-BC-2026-Q4',
						title: 'Dataset Sebaran Kuota Beasiswa per Kabupaten/Kota 2026',
						format: 'CSV',
						sizeLabel: '92 KB',
						updatedAt: '20 Des 2026',
						unit: 'Satu Data Provinsi Sulawesi Tengah',
						summary:
							'Tabel terbuka alokasi kuota afirmasi, kuota prestasi, dan pagu anggaran per klaster wilayah.',
						filename: 'DATA-BC-2026-Kuota-KabKota.csv',
						content:
							'Klaster,Afirmasi,Prestasi,Anggaran_M\n"Palu, Sigi & Donggala",2450,1750,62.4\n"Parigi Moutong & Poso",1820,1180,44.8\n'
					}
				]
			},
			'media-gallery': {
				id: 't1-media-gallery',
				type: 'media-gallery',
				eyebrow: 'Dokumentasi Lapangan · 2026',
				title: 'Sosialisasi, loket bantuan MPP, dan temu mahasiswa penerima manfaat',
				subtitle: 'Klik foto mana saja untuk melihat dokumentasi dalam ukuran penuh.',
				items: [
					{
						id: 'gal-bc-1',
						src: PORTAL_PHOTOS.umkmSummit,
						alt: 'Sosialisasi program pendidikan provinsi di auditorium Palu',
						title: 'Forum Sosialisasi Program Daerah',
						caption:
							'Pemaparan petunjuk teknis pendaftaran dan mekanisme penyaluran UKT non-tunai bersama perwakilan kampus.',
						credit: 'Humas Prov. Sulteng'
					},
					{
						id: 'gal-bc-2',
						src: PORTAL_PHOTOS.mppService,
						alt: 'Loket layanan konsultasi dan verifikasi berkas warga di MPP Palu',
						title: 'Loket Pendampingan MPP Kota Palu',
						caption:
							'Petugas membantu pemindaian berkas dan pengecekan status PDDIKTI secara gratis bagi pendaftar.',
						credit: 'Diskominfo Santik Sulteng'
					},
					{
						id: 'gal-bc-3',
						src: PORTAL_PHOTOS.civicHall,
						alt: 'Kompleks Kantor Gubernur Provinsi Sulawesi Tengah pada sore hari',
						title: 'Pusat Koordinasi Kantor Gubernur',
						caption:
							'Kantor Gubernur Jl. Dr. Sam Ratulangi No. 101 Palu sebagai pusat monitoring layanan 13 kab/kota.',
						credit: 'Biro Adpim Sulteng'
					},
					{
						id: 'gal-bc-4',
						src: PORTAL_PHOTOS.festival,
						alt: 'Kegiatan temu karya dan pameran inovasi pemuda Sulawesi Tengah',
						title: 'Pameran Karya & Riset Mahasiswa',
						caption:
							'Etalase hasil riset terapan dan kewirausahaan pemuda dari berbagai kabupaten di Sulawesi Tengah.',
						credit: 'Disdik Prov. Sulteng'
					}
				]
			},
			'cta-banner': {
				id: 't1-cta-banner',
				type: 'cta-banner',
				eyebrow: 'Tindak Lanjut · Layanan Tanpa Login',
				mutedHeadline: 'Siap mengecek persyaratan lengkap?',
				primaryHeadline: 'Buka direktori layanan pendidikan atau hubungi posko bantuan resmi.',
				description:
					'Seluruh pendaftaran dan konsultasi berkas dilayani tanpa biaya. Bila menemukan kendala sistem atau indikasi pungutan, laporkan segera melalui kanal LaporSulteng.',
				serviceMeta: 'Senin–Jumat 08:00–16:00 WITA · Hotline (0451) 421111 · Darurat 112',
				primaryAction: { label: 'Buka Layanan Publik', targetRoute: '/layanan' },
				secondaryAction: { label: 'Lapor Kendala / PPID', targetRoute: '/ppid' }
			}
		}
	},
	{
		id: 'infrastruktur-konektivitas',
		label: 'Koridor Infrastruktur & Logistik 2026',
		eyebrow: 'Pembangunan Wilayah · Dinas BMPR & Cikasda Sulteng',
		summary:
			'Informasi publik mengenai preservasi Koridor Kebun Kopi, Jembatan IV Palu, irigasi Gumbasa, dan rute Bus Trans Palu.',
		blocks: {
			'hero-split': {
				id: 't2-hero-split',
				type: 'hero-split',
				eyebrow: 'Program BERANI Lancar · Infrastruktur 2026',
				indexLabel: 'Halaman Informasi · Konektivitas',
				mutedHeadline: 'Menghubungkan pesisir, lembah, dan kepulauan.',
				primaryHeadline: 'Pemantauan terbuka proyek jalan provinsi, jembatan, dan irigasi Gumbasa.',
				description:
					'Akses informasi status pengerjaan fisik, jadwal buka-tutup arus lalu lintas non-sibuk, pagu anggaran DPA, serta kanal pelaporan kerusakan ruas jalan provinsi di 13 kabupaten/kota.',
				highlights: [
					{ label: 'Pagu Infrastruktur', value: 'Rp 1,68 T' },
					{ label: 'Realisasi Fisik', value: '88,1%' },
					{ label: 'Ruas Mantap', value: '1.648 km' }
				],
				primaryAction: { label: 'Periksa Anggaran APBD', targetRoute: '/transparansi' },
				secondaryAction: { label: 'Laporkan Jalan Rusak', targetRoute: '/ppid' },
				image: PORTAL_PHOTOS.infrastructure,
				imageAlt:
					'Jembatan pesisir Teluk Palu dan jalur logistik utama Sulawesi Tengah pada malam hari'
			},
			'hero-editorial': {
				id: 't2-hero-editorial',
				type: 'hero-editorial',
				eyebrow: 'Konektivitas Strategis · Palu–Parigi–Banggai',
				title: 'Koridor Logistik Kebun Kopi & Jaringan Irigasi Lembah Palu–Sigi',
				summary:
					'Modernisasi urat nadi distribusi pangan dan komoditas antarkabupaten yang dipantau secara terbuka melalui ledger APBD dan pelaporan lapangan warga.',
				image: PORTAL_PHOTOS.fieldInspection,
				imageAlt:
					'Tim pejabat dan insinyur meninjau gambar teknis proyek jembatan dan koridor pesisir Palu',
				facts: [
					{ label: 'Koridor Kebun Kopi', value: '91,4% Selesai' },
					{ label: 'Jembatan IV Palu', value: '96,2% Uji Beban' },
					{ label: 'Irigasi Gumbasa', value: '34,0 km Direhab' }
				],
				primaryAction: { label: 'Buka Transparansi APBD', targetRoute: '/transparansi' }
			},
			'metric-strip': {
				id: 't2-metric-strip',
				type: 'metric-strip',
				eyebrow: 'Realisasi Fisik & Fiskal · Triwulan IV 2026',
				title: 'Ringkasan Capaian Sektor Infrastruktur Daerah',
				metrics: [
					{
						value: 'Rp 1,48 T',
						label: 'Realisasi Anggaran',
						detail: 'Dari pagu Rp 1,68 T (88,1% serapan)'
					},
					{
						value: '91,4%',
						label: 'Preservasi Kebun Kopi',
						detail: '48,6 km stabilisasi lereng & bahu jalan'
					},
					{
						value: '8.180 ha',
						label: 'Layanan Irigasi Gumbasa',
						detail: 'Menopang sentra pangan Lembah Palu–Sigi'
					},
					{
						value: '48 Jam',
						label: 'Target Tanggap Darurat',
						detail: 'Alat berat siaga pada titik rawan longsor'
					}
				]
			},
			'split-feature': {
				id: 't2-split-feature',
				type: 'split-feature',
				mediaPosition: 'left',
				indexLabel: '01.',
				eyebrow: 'Stabilitas Jalur & Keselamatan',
				title: 'Penanganan drainase lereng dan pengaturan arus logistik tanpa menutup total akses',
				paragraphs: [
					'Koridor Kebun Kopi merupakan penghubung vital antara Pantai Barat (Palu–Donggala) dan Pantai Timur (Parigi–Poso–Luwuk). Pekerjaan penahan tebing dan perbaikan drainase dilakukan bertahap untuk meminimalkan gangguan distribusi logistik.',
					'Sistem buka-tutup terbatas hanya diterapkan pada jam non-sibuk pukul 10:00–12:00 WITA, dengan informasi pembaruan harian yang dipublikasikan terbuka bersama Dinas Perhubungan.'
				],
				bullets: [
					'Pemasangan 14 titik sensor pergerakan tanah dan peringatan dini curah hujan tinggi.',
					'Pelebaran bahu jalan dan penambahan lampu penerangan tenaga surya pada tikungan kritis.',
					'Posko alat berat 24 jam bersama BPBD Sulawesi Tengah untuk respon longsor cepat.'
				],
				image: PORTAL_PHOTOS.fieldInspection,
				imageAlt:
					'Peninjauan teknis tim Bina Marga terhadap gambar kerja proyek infrastruktur koridor jalan provinsi',
				imageCaption:
					'Evaluasi teknis lapangan Dinas BMPR Provinsi Sulawesi Tengah memastikan mutu struktur sebelum uji laik fungsi.',
				action: { label: 'Lihat Paket Tender LPSE', targetRoute: '/transparansi' }
			},
			'card-grid': {
				id: 't2-card-grid',
				type: 'card-grid',
				eyebrow: 'Empat Fokus Pembangunan · 2026',
				title: 'Klaster prioritas konektivitas dan sumber daya air',
				subtitle:
					'Setiap proyek mencantumkan nomor DPA dan instansi penanggung jawab secara terbuka.',
				columns: 3,
				cards: [
					{
						index: '01',
						title: 'Preservasi Jalan Provinsi',
						body: 'Pemeliharaan berkala dan pelebaran ruas penghubung sentra produksi kakao, kopi, serta kawasan industri daerah.',
						meta: 'Dinas BMPR · Rp 840 M'
					},
					{
						index: '02',
						title: 'Irigasi & Pengendali Banjir',
						body: 'Rehabilitasi saluran sekunder Gumbasa serta penguatan tanggul pengendali banjir pada DAS Sungai Palu.',
						meta: 'Dinas Cikasda · Rp 510 M'
					},
					{
						index: '03',
						title: 'Trans Palu & Pelabuhan Rakyat',
						body: 'Integrasi halte koridor Bus Trans Palu serta revitalisasi dermaga penyeberangan pulau Banggai dan Togean.',
						meta: 'Dinas Perhubungan · Rp 330 M'
					}
				]
			},
			'process-steps': {
				id: 't2-process-steps',
				type: 'process-steps',
				eyebrow: 'Partisipasi Pengawasan Warga',
				title: 'Cara melaporkan jalan rusak atau drainase tersumbat via LaporSulteng',
				subtitle:
					'Kebijakan No Wrong Door memastikan laporan warga langsung diteruskan ke UPT wilayah terkait.',
				steps: [
					{
						number: '01',
						title: 'Catat Lokasi & Patokan KM',
						duration: '2 Menit',
						description:
							'Sebutkan nama kabupaten/kota, kecamatan, ruas jalan, dan patokan terdekat agar tim survei tepat sasaran.'
					},
					{
						number: '02',
						title: 'Kirim Laporan (Bisa Anonim)',
						duration: 'Langsung Terdaftar',
						description:
							'Sampaikan kronologi singkat di halaman PPID & LaporSulteng; sistem langsung menerbitkan nomor tiket.'
					},
					{
						number: '03',
						title: 'Disposisi ke UPT BMPR',
						duration: 'Maks. 3 Hari Kerja',
						description:
							'Admin penghubung menentukan kewenangan (Jalan Nasional, Provinsi, atau Kab/Kota) dan menjadwalkan inspeksi.'
					},
					{
						number: '04',
						title: 'Penanganan & Bukti Selesai',
						duration: 'Terpantau di Tiket',
						description:
							'Status perbaikan diperbarui terbuka pada kode tiket registrasi dan diawasi Inspektorat Daerah.'
					}
				]
			},
			'data-table': {
				id: 't2-data-table',
				type: 'data-table',
				eyebrow: 'Matriks Proyek Strategis · Des 2026',
				title: 'Progres fisik dan pagu paket infrastruktur utama',
				subtitle:
					'Pemantauan bulanan terintegrasi antara Dinas BMPR, Cikasda, dan BPKAD Sulawesi Tengah.',
				columns: [
					{ key: 'proyek', label: 'Nama Paket / Koridor', align: 'left' },
					{ key: 'cakupan', label: 'Cakupan', align: 'right', numeric: true },
					{ key: 'progres', label: 'Progres Fisik', align: 'right', numeric: true },
					{ key: 'status', label: 'Status Lapangan', align: 'left' }
				],
				rows: [
					{
						proyek: 'Koridor Kebun Kopi (Palu–Parigi)',
						cakupan: '48,6 km',
						progres: '91,4%',
						status: 'Finishing bahu jalan & drainase'
					},
					{
						proyek: 'Jembatan IV Palu & Koridor Pesisir',
						cakupan: '2,4 km',
						progres: '96,2%',
						status: 'Uji pencahayaan & marka'
					},
					{
						proyek: 'Irigasi Gumbasa Saluran Sekunder',
						cakupan: '34,0 km',
						progres: '87,5%',
						status: 'Normalisasi saluran & pintu air'
					},
					{
						proyek: 'Dermaga Penyeberangan Kepulauan',
						cakupan: '4 Dermaga',
						progres: '84,0%',
						status: 'Pemasangan fender & ruang tunggu'
					}
				],
				footerRow: {
					proyek: 'Rata-rata Capaian Sektor Infrastruktur',
					cakupan: '13 Kab/Kota',
					progres: '89,8%',
					status: 'Sesuai target akhir tahun'
				},
				sourceNote:
					'Sumber: Laporan Realisasi Fisik Triwulan IV · Dinas BMPR & Cikasda Sulawesi Tengah.',
				csvFilename: 'progres-infrastruktur-sulteng-2026.csv'
			},
			'accordion-faq': {
				id: 't2-accordion-faq',
				type: 'accordion-faq',
				eyebrow: 'Klarifikasi Kewenangan & Jadwal',
				title: 'Pertanyaan umum seputar jalan provinsi dan irigasi',
				summary:
					'Memahami perbedaan ruas jalan nasional, provinsi, dan kabupaten serta jadwal operasional jalur.',
				contactNote:
					'Kendala darurat longsor atau pohon tumbang? Segera hubungi Call Center 112 (24 Jam).',
				items: [
					{
						id: 'faq-inf-1',
						question: 'Bagaimana warga membedakan jalan provinsi dan jalan kabupaten saat melapor?',
						answer:
							'Warga tidak perlu menebak kewenangan ruas jalan. Melalui sistem No Wrong Door LaporSulteng, tim pengelola akan meneruskan laporan Anda secara otomatis ke BPJN (Nasional), Dinas BMPR (Provinsi), atau Dinas PU Kabupaten/Kota.'
					},
					{
						id: 'faq-inf-2',
						question: 'Jam berapa pemberlakuan buka-tutup arus lalu lintas di Koridor Kebun Kopi?',
						answer:
							'Penutupan sementara hanya dilakukan saat pemasangan material lereng di luar jam sibuk, yakni pukul 10:00–12:00 WITA, dengan prioritas lintasan bagi ambulans dan kendaraan darurat.'
					},
					{
						id: 'faq-inf-3',
						question: 'Di mana masyarakat bisa melihat nilai kontrak dan pemenang tender proyek?',
						answer:
							'Seluruh paket tender, nilai HPS, dan pemenang lelang tersedia terbuka pada halaman Transparansi & Data bagian Pengadaan LPSE & RUP.'
					}
				]
			},
			'statement-quote': {
				id: 't2-statement-quote',
				type: 'statement-quote',
				eyebrow: 'Prinsip Akuntabilitas Pembangunan',
				quote:
					'Setiap kilometer jalan yang diperbaiki dan saluran irigasi yang dipulihkan harus dapat diawasi publik — mulai dari nilai pagu, pemenang tender, hingga kondisi nyata di lapangan.',
				speaker: 'dr. Reny A. Lamadjido, Sp.PK., M.Kes.',
				role: 'Wakil Gubernur Provinsi Sulawesi Tengah',
				context: 'Rapat Evaluasi Fisik Infrastruktur Daerah · Palu 2026',
				portrait: PORTAL_PHOTOS.viceGovernor,
				portraitAlt: 'Potret resmi Wakil Gubernur Provinsi Sulawesi Tengah'
			},
			'document-list': {
				id: 't2-document-list',
				type: 'document-list',
				eyebrow: 'Dokumen Teknis & Peta Ruas',
				title: 'Arsip rencana preservasi & peta jaringan transportasi',
				subtitle: 'Tersedia terbuka untuk akademisi, pelaku logistik, dan warga Sulawesi Tengah.',
				documents: [
					{
						id: 'doc-inf-1',
						code: 'DPA-BMPR-2026-01',
						title: 'Ringkasan DPA Preservasi Jalan Provinsi & Koridor Kebun Kopi 2026',
						format: 'PDF',
						sizeLabel: '3,4 MB',
						updatedAt: '22 Des 2026',
						unit: 'Dinas Bina Marga & Penataan Ruang',
						summary:
							'Daftar ruas jalan mantap, panjang penanganan, nilai paket, dan jadwal pemeliharaan berkala.',
						filename: 'DPA-BMPR-2026-01-Ringkasan.txt',
						content:
							'RINGKASAN DPA PRESERVASI JALAN PROVINSI SULAWESI TENGAH 2026\nPagu: Rp 840 Miliar\nRealisasi: Rp 748 Miliar (89,0%)\n'
					},
					{
						id: 'doc-inf-2',
						code: 'DISHUB-TP-2026',
						title: 'Jadwal Keberangkatan Koridor Bus Trans Palu & Penyeberangan Rakyat',
						format: 'CSV',
						sizeLabel: '112 KB',
						updatedAt: '19 Des 2026',
						unit: 'Dinas Perhubungan Prov. Sulawesi Tengah',
						summary:
							'Jam operasional halte utama (05:30–20:30 WITA), rute subsidi pelajar Rp 0, dan jadwal dermaga.',
						filename: 'DISHUB-TP-2026-Jadwal-Koridor.csv',
						content:
							'Koridor,Jam_Mulai,Jam_Selesai,Tarif_Pelajar\nKoridor 1 Pusat Kota-Mamboro,05:30,20:30,Rp 0\nKoridor 2 Palu-Sigi Biromaru,06:00,20:00,Rp 0\n'
					}
				]
			},
			'media-gallery': {
				id: 't2-media-gallery',
				type: 'media-gallery',
				eyebrow: 'Arsip Visual Pembangunan',
				title: 'Dokumentasi lapangan koridor jembatan, jalan, dan layanan daerah',
				subtitle: 'Tinjau kondisi fisik infrastruktur Sulawesi Tengah dalam resolusi penuh.',
				items: [
					{
						id: 'gal-inf-1',
						src: PORTAL_PHOTOS.infrastructure,
						alt: 'Jembatan pesisir Teluk Palu yang diterangi lampu jalan pada malam hari',
						title: 'Jembatan Pesisir Teluk Palu',
						caption:
							'Pengujian sistem penerangan jalan dan marka reflektor pada koridor pesisir utama.',
						credit: 'Dinas BMPR Sulteng'
					},
					{
						id: 'gal-inf-2',
						src: PORTAL_PHOTOS.fieldInspection,
						alt: 'Tim teknis provinsi meninjau peta proyek infrastruktur lapangan',
						title: 'Inspeksi Teknis Lapangan',
						caption:
							'Pemeriksaan mutu aspal dan saluran drainase bersama konsultan pengawas independen.',
						credit: 'Biro Adpim Sulteng'
					},
					{
						id: 'gal-inf-3',
						src: PORTAL_PHOTOS.civicHall,
						alt: 'Gedung Kantor Gubernur Sulawesi Tengah di Kota Palu',
						title: 'Pusat Kendali Evaluasi Proyek',
						caption: 'Rapat koordinasi bulanan percepatan serapan anggaran dan pemantauan LPSE.',
						credit: 'Diskominfo Santik Sulteng'
					},
					{
						id: 'gal-inf-4',
						src: PORTAL_PHOTOS.mppService,
						alt: 'Loket informasi layanan publik dan pengaduan warga',
						title: 'Loket Pengaduan & Informasi Ruas',
						caption:
							'Warga dapat memantau status laporan jalan rusak langsung melalui loket maupun daring.',
						credit: 'Humas Prov. Sulteng'
					}
				]
			},
			'cta-banner': {
				id: 't2-cta-banner',
				type: 'cta-banner',
				eyebrow: 'Pengawasan Bersama · Data Terbuka',
				mutedHeadline: 'Temukan kendala ruas jalan atau ingin cek tender?',
				primaryHeadline: 'Periksa transparansi LPSE & APBD atau kirim laporan lapangan Anda.',
				description:
					'Partisipasi warga membantu mempercepat identifikasi kerusakan jalan provinsi dan menjaga kualitas pekerjaan lapangan di seluruh 13 kabupaten/kota.',
				serviceMeta: 'Darurat Kebencanaan 112 (24 Jam) · LaporSulteng Disposisi Maks. 3 Hari Kerja',
				primaryAction: { label: 'Buka Portal Transparansi', targetRoute: '/transparansi' },
				secondaryAction: { label: 'Kirim Laporan Lapangan', targetRoute: '/ppid' }
			}
		}
	},
	{
		id: 'umkm-ekonomi-kreatif',
		label: 'Hilirisasi UMKM & Wastra Daerah',
		eyebrow: 'Ekonomi Kerakyatan · Diskop UKM & DPMPTSP Sulteng',
		summary:
			'Panduan lengkap NIB gratis, sertifikasi halal self-declare, verifikasi KUR 3 hari kerja, dan kurasi e-Katalog Lokal.',
		blocks: {
			'hero-split': {
				id: 't3-hero-split',
				type: 'hero-split',
				eyebrow: 'Program BERANI Makmur · Ekonomi Daerah',
				indexLabel: 'Halaman Informasi · UMKM & Koperasi',
				mutedHeadline: 'Naik kelas dari sentra lokal menuju pasar ekspor.',
				primaryHeadline:
					'Fasilitasi NIB, Halal gratis, dan KUR 3 hari kerja bagi UMKM Sulawesi Tengah.',
				description:
					'Integrasi basis data OSS RBA, klinik kemasan, dan kurasi produk unggulan wastra Donggala, kopi Napu, kakao Poso, serta olahan pesisir Banggai langsung ke e-Katalog Pemerintah Daerah.',
				highlights: [
					{ label: 'Target UMKM 2026', value: '25.000 Unit' },
					{ label: 'Verifikasi KUR', value: 'Maks. 3 Hari' },
					{ label: 'Biaya NIB & Halal', value: 'Gratis (Rp 0)' }
				],
				primaryAction: { label: 'Lihat Katalog UMKM', targetRoute: '/transparansi' },
				secondaryAction: { label: 'Daftar Klinik OSS', targetRoute: '/layanan' },
				image: PORTAL_PHOTOS.umkmTenun,
				imageAlt: 'Kain tenun sutra Donggala bermotif Bomba karya pengrajin Sulawesi Tengah'
			},
			'hero-editorial': {
				id: 't3-hero-editorial',
				type: 'hero-editorial',
				eyebrow: 'Komoditas Unggulan · Indikasi Geografis',
				title: 'Wastra Sutra Donggala, Kopi Napu & Kakao Fermentasi Sulawesi Tengah',
				summary:
					'Pendampingan terpadu legalitas usaha, uji laboratorium pangan, desain kemasan ekspor, dan temu mitra pembiayaan tanpa biaya bagi koperasi serta perajin lokal.',
				image: PORTAL_PHOTOS.umkmCoffee,
				imageAlt:
					'Kopi single-origin Napu dan biji kakao fermentasi kemasan ekspor Sulawesi Tengah',
				facts: [
					{ label: 'Koperasi Terintegrasi', value: '550 Unit Aktif' },
					{ label: 'Plafon KUR Tersalur', value: 'Rp 925 Miliar' },
					{ label: 'Pasar Rakyat Binaan', value: '26 Titik Aktif' }
				],
				primaryAction: { label: 'Jelajahi Direktori UMKM', targetRoute: '/transparansi' }
			},
			'metric-strip': {
				id: 't3-metric-strip',
				type: 'metric-strip',
				eyebrow: 'Dampak Ekonomi Kerakyatan · 2026',
				title: 'Statistik Digitalisasi Koperasi & Pelaku Usaha Mikro',
				metrics: [
					{
						value: '25.000',
						label: 'UMKM Terverifikasi NIB',
						detail: 'Tumbuh +38% dibanding tahun 2025'
					},
					{
						value: '3 Hari',
						label: 'SLA Rekomendasi KUR',
						detail: 'Dipangkas dari sebelumnya 14 hari kerja'
					},
					{
						value: '550',
						label: 'Koperasi Terdigitalisasi',
						detail: 'Tersambung dengan bank penyalur daerah'
					},
					{
						value: 'Rp 0',
						label: 'Biaya Kurasi & Halal',
						detail: 'Difasilitasi penuh Diskop UKM & DPMPTSP'
					}
				]
			},
			'split-feature': {
				id: 't3-split-feature',
				type: 'split-feature',
				mediaPosition: 'right',
				indexLabel: '01.',
				eyebrow: 'Kurasi & Akses Pasar',
				title: 'Dari legalitas NIB hingga masuk katalog pengadaan resmi pemerintah daerah',
				paragraphs: [
					'Banyak produk unggulan Sulawesi Tengah memiliki mutu bahan baku kelas ekspor, namun terkendala sertifikasi izin edar dan standar pelabelan. Klinik KUKM hadir mendampingi pelaku usaha langkah demi langkah hingga lulus kurasi.',
					'Produk yang terkurasi memperoleh akses prioritas dalam etalase e-Katalog Lokal pengadaan instansi pemerintah sekaligus temu bisnis berkala dengan eksportir nasional.'
				],
				bullets: [
					'Pendampingan pemilihan KBLI 5 digit dan penerbitan NIB di hari yang sama.',
					'Uji mutu pangan, fasilitasi sertifikasi Halal self-declare, dan foto katalog profesional.',
					'Akses rekomendasi KUR elektronik berbasis riwayat transaksi koperasi aktif.'
				],
				image: PORTAL_PHOTOS.umkmTenun,
				imageAlt: 'Detail motif geometris kain tenun sutra Donggala',
				imageCaption:
					'Sentra Tenun Sutra Donggala menjadi salah satu klaster prioritas perlindungan Indikasi Geografis dan ekspor.',
				action: { label: 'Ikuti Agenda Workshop', targetRoute: '/acara' }
			},
			'card-grid': {
				id: 't3-card-grid',
				type: 'card-grid',
				eyebrow: 'Klaster Unggulan · 13 Kabupaten/Kota',
				title: 'Tiga sektor hilirisasi prioritas ekonomi Sulawesi Tengah',
				subtitle:
					'Setiap klaster mendapatkan kuota pelatihan vokasi dan dukungan pameran dagang regional.',
				columns: 3,
				cards: [
					{
						index: '01',
						title: 'Wastra & Kerajinan Tangan',
						body: 'Tenun sutra Donggala motif Bomba, kayu hitam olahan legal, serta kerajinan anyaman tradisional pesisir.',
						meta: 'Donggala · Palu · Sigi'
					},
					{
						index: '02',
						title: 'Kopi, Kakao & Perkebunan',
						body: 'Arabika dataran tinggi Napu, kakao fermentasi 72 jam Poso–Parigi, serta VCO kelapa murni cold-pressed.',
						meta: 'Poso · Parigi Moutong · Tolitoli'
					},
					{
						index: '03',
						title: 'Pangan Pesisir & Rumput Laut',
						body: 'Olahan rumput laut Eucheuma cottonii, ikan asap higienis, dan produk hasil laut bernilai tambah.',
						meta: 'Banggai · Bangkep · Morowali'
					}
				]
			},
			'process-steps': {
				id: 't3-process-steps',
				type: 'process-steps',
				eyebrow: 'Alur Pendampingan Klinik KUKM',
				title: 'Empat tahap UMKM masuk e-Katalog Lokal & KUR Elektronik',
				subtitle: 'Pelaku usaha dapat memulai secara daring atau langsung di gerai MPP terdekat.',
				steps: [
					{
						number: '01',
						title: 'Penerbitan NIB OSS RBA',
						duration: '1 Hari Kerja',
						description:
							'Daftarkan profil usaha dan kode KBLI dengan bantuan petugas Klinik Perizinan tanpa biaya.'
					},
					{
						number: '02',
						title: 'Kurasi Mutu & Kemasan',
						duration: '3–5 Hari Kerja',
						description:
							'Bawa sampel produk untuk evaluasi label nutrisi, sertifikasi Halal/PIRT, dan pemotretan katalog.'
					},
					{
						number: '03',
						title: 'Verifikasi KUR Elektronik',
						duration: 'Maks. 3 Hari Kerja',
						description:
							'Sistem mencocokkan NIB aktif dan catatan omzet sederhana 3 bulan untuk rekomendasi bank penyalur.'
					},
					{
						number: '04',
						title: 'Tayang di e-Katalog Lokal',
						duration: 'Aktif Berkelanjutan',
						description:
							'Produk tampil di direktori resmi UMKM Sulawesi Tengah dan dapat dibeli langsung oleh 49 OPD.'
					}
				]
			},
			'data-table': {
				id: 't3-data-table',
				type: 'data-table',
				eyebrow: 'Target Penyaluran · Diskop UKM 2026',
				title: 'Sebaran target koperasi, NIB, dan proyeksi pembiayaan KUR',
				subtitle: 'Data konsolidasi lintas 13 Dinas Koperasi Kabupaten/Kota bersama bank penyalur.',
				columns: [
					{ key: 'wilayah', label: 'Klaster Wilayah', align: 'left' },
					{ key: 'koperasi', label: 'Koperasi Aktif', align: 'right', numeric: true },
					{ key: 'umkm', label: 'Target NIB UMKM', align: 'right', numeric: true },
					{ key: 'kur', label: 'Proyeksi KUR (Rp M)', align: 'right', numeric: true }
				],
				rows: [
					{ wilayah: 'Kota Palu, Sigi & Donggala', koperasi: '184', umkm: '9.450', kur: '342,5' },
					{ wilayah: 'Parigi Moutong & Poso', koperasi: '142', umkm: '6.820', kur: '248,0' },
					{
						wilayah: 'Banggai, Bangkep & Banggai Laut',
						koperasi: '118',
						umkm: '4.610',
						kur: '176,4'
					},
					{
						wilayah: 'Morowali, Morut, Tolitoli, Buol & Touna',
						koperasi: '106',
						umkm: '4.120',
						kur: '158,1'
					}
				],
				footerRow: {
					wilayah: 'Total Sulawesi Tengah (13 Kab/Kota)',
					koperasi: '550',
					umkm: '25.000',
					kur: '925,0'
				},
				sourceNote: 'Sumber: Basis Data Terpadu Dinas Koperasi & UKM Prov. Sulawesi Tengah 2026.',
				csvFilename: 'sebaran-umkm-kur-sulteng-2026.csv'
			},
			'accordion-faq': {
				id: 't3-accordion-faq',
				type: 'accordion-faq',
				eyebrow: 'Panduan Pelaku Usaha',
				title: 'Pertanyaan umum pendaftaran NIB, Halal, dan e-Katalog',
				summary:
					'Informasi praktis bagi usaha rumahan maupun koperasi desa yang baru pertama kali mengurus izin.',
				contactNote:
					'Jadwal Klinik Perizinan Jemput Bola tersedia setiap bulan di menu Agenda & Acara Daerah.',
				items: [
					{
						id: 'faq-umkm-1',
						question:
							'Apakah usaha rumahan berskala mikro wajib memiliki NPWP badan untuk membuat NIB?',
						answer:
							'Tidak wajib. Usaha perorangan berskala mikro cukup menggunakan KTP-el (NIK yang telah terpadankan sebagai NPWP pribadi) untuk menerbitkan NIB risiko rendah dalam satu hari kerja.'
					},
					{
						id: 'faq-umkm-2',
						question: 'Berapa biaya pendampingan sertifikasi Halal self-declare bagi UMKM pangan?',
						answer:
							'Gratis (Rp 0) melalui kuota fasilitasi Diskop UKM Provinsi dan pendamping Proses Produk Halal (PPH) resmi di kabupaten/kota.'
					},
					{
						id: 'faq-umkm-3',
						question:
							'Bagaimana syarat agar produk UMKM bisa tampil di direktori resmi portal provinsi?',
						answer:
							'Produk wajib memiliki NIB aktif, alamat sentra produksi di Sulawesi Tengah, foto produk jelas, dan telah melalui kurasi singkat oleh tim Diskop UKM.'
					}
				]
			},
			'statement-quote': {
				id: 't3-statement-quote',
				type: 'statement-quote',
				eyebrow: 'Arah Kebijakan Ekonomi Rakyat',
				quote:
					'Pelaku usaha kecil di Donggala, Parigi, Poso, hingga Banggai tidak boleh kalah cepat hanya karena urusan berkas. Begitu NIB terbit, akses pasar dan pembiayaan harus terbuka nyata.',
				speaker: 'Dr. H. Anwar Hafid, M.Si.',
				role: 'Gubernur Provinsi Sulawesi Tengah',
				context: 'Rapat Koordinasi Penguatan Koperasi & UMKM · Palu 2026',
				portrait: PORTAL_PHOTOS.governor,
				portraitAlt: 'Potret resmi Gubernur Provinsi Sulawesi Tengah'
			},
			'document-list': {
				id: 't3-document-list',
				type: 'document-list',
				eyebrow: 'Perangkat Kerja UMKM',
				title: 'Panduan pendaftaran OSS, ceklis Halal, dan templat omzet KUR',
				subtitle:
					'Unduh berkas panduan resmi yang digunakan di seluruh Klinik KUKM Sulawesi Tengah.',
				documents: [
					{
						id: 'doc-umkm-1',
						code: 'KUKM-2026-07',
						title: 'Buku Panduan Pendaftaran NIB OSS RBA & Kode KBLI Populer UMKM',
						format: 'PDF',
						sizeLabel: '1,6 MB',
						updatedAt: '25 Sep 2026',
						unit: 'DPMPTSP & Diskop UKM Sulteng',
						summary:
							'Panduan bergambar langkah demi langkah pengisian OSS bagi usaha kuliner, kerajinan, dan pertanian.',
						filename: 'KUKM-2026-07-Panduan-OSS-NIB.txt',
						content:
							'PANDUAN RINGKAS NIB OSS RBA SULAWESI TENGAH\nBiaya: Rp 0\nWaktu Terbit: 1 Hari Kerja (Risiko Rendah)\n'
					},
					{
						id: 'doc-umkm-2',
						code: 'KUKM-2026-11',
						title: 'Templat Pencatatan Omzet Sederhana 3 Bulan untuk Verifikasi KUR',
						format: 'CSV',
						sizeLabel: '64 KB',
						updatedAt: '25 Sep 2026',
						unit: 'Bidang Pembiayaan KUKM Sulteng',
						summary:
							'Format tabel arus kas bulanan ringan yang diterima langsung oleh bank penyalur KUR daerah.',
						filename: 'KUKM-2026-11-Templat-Omzet-KUR.csv',
						content:
							'Bulan,Total_Penjualan_Rp,Biaya_Bahan_Rp,Surplus_Bersih_Rp\nBulan 1,12500000,7200000,5300000\nBulan 2,14100000,7900000,6200000\n'
					}
				]
			},
			'media-gallery': {
				id: 't3-media-gallery',
				type: 'media-gallery',
				eyebrow: 'Etalase Karya & Kegiatan UMKM',
				title: 'Dokumentasi sentra tenun, komoditas kopi, dan pameran daerah',
				subtitle: 'Potret nyata geliat pelaku usaha binaan di berbagai kabupaten Sulawesi Tengah.',
				items: [
					{
						id: 'gal-umkm-1',
						src: PORTAL_PHOTOS.umkmTenun,
						alt: 'Kain tenun sutra Donggala motif Bomba warna merah tua dan emas',
						title: 'Wastra Sutra Donggala',
						caption:
							'Ditenun manual menggunakan alat tenun bukan mesin oleh generasi ketiga perajin pesisir.',
						credit: 'Diskop UKM Sulteng'
					},
					{
						id: 'gal-umkm-2',
						src: PORTAL_PHOTOS.umkmCoffee,
						alt: 'Kopi sangrai Napu dan buah kakao fermentasi standar ekspor',
						title: 'Kopi Napu & Kakao Fermentasi',
						caption:
							'Komoditas dataran tinggi 1.400 mdpl yang telah mengantongi sertifikat Halal dan SNI.',
						credit: 'Koperasi Tani Napu'
					},
					{
						id: 'gal-umkm-3',
						src: PORTAL_PHOTOS.festival,
						alt: 'Pameran produk kerajinan dan kuliner daerah Sulawesi Tengah',
						title: 'Pameran Dagang & Budaya Daerah',
						caption:
							'Temu langsung antara 85 tenant UMKM terkurasi dengan peritel dan eksportir nasional.',
						credit: 'Humas Prov. Sulteng'
					},
					{
						id: 'gal-umkm-4',
						src: PORTAL_PHOTOS.umkmSummit,
						alt: 'Peserta rapat koordinasi digitalisasi koperasi dan UMKM',
						title: 'Rakor Digitalisasi 25 Ribu UMKM',
						caption:
							'Kesepakatan integrasi basis data koperasi desa bersama himpunan perbankan daerah.',
						credit: 'Biro Adpim Sulteng'
					}
				]
			},
			'cta-banner': {
				id: 't3-cta-banner',
				type: 'cta-banner',
				eyebrow: 'Klinik KUKM & Perizinan Terpadu',
				mutedHeadline: 'Ingin mengurus NIB atau ikut pelatihan gratis?',
				primaryHeadline: 'Cek jadwal workshop terdekat atau buka standar layanan perizinan.',
				description:
					'Pendampingan tersedia di Balai Pelatihan KUKM Palu, Mal Pelayanan Publik, serta agenda jemput bola di 13 kabupaten/kota.',
				serviceMeta: 'Klinik KUKM (0451) 481204 · DPMPTSP (0451) 424490 · Layanan Rp 0',
				primaryAction: { label: 'Lihat Agenda Pelatihan', targetRoute: '/acara' },
				secondaryAction: { label: 'Standar Layanan OSS', targetRoute: '/layanan' }
			}
		}
	},
	{
		id: 'kesehatan-siaga-darurat',
		label: 'Kesehatan RSUD Undata & Siaga 112',
		eyebrow: 'Perlindungan Warga · Dinkes, RSUD Undata & BPBD Sulteng',
		summary:
			'Panduan rujukan RSUD Undata Palu, aktivasi layanan BERANI Sehat, PSC 119, dan protokol siaga darurat 112.',
		blocks: {
			'hero-split': {
				id: 't4-hero-split',
				type: 'hero-split',
				eyebrow: 'Program BERANI Sehat · Perlindungan 24 Jam',
				indexLabel: 'Halaman Informasi · Kesehatan & Darurat',
				mutedHeadline: 'Layanan medis cepat dan kesiapsiagaan bencana.',
				primaryHeadline: 'Rujukan RSUD Undata Palu, PSC 119, dan Call Center Darurat 112.',
				description:
					'Informasi terpadu prosedur rujukan rumah sakit provinsi, pemanfaatan jaminan kesehatan daerah BERANI Sehat, serta panduan peringatan dini banjir dan gempa bumi bagi seluruh warga.',
				highlights: [
					{ label: 'Darurat & Medis', value: '112 / PSC 119' },
					{ label: 'Biaya Peserta JKN', value: 'Gratis (Rp 0)' },
					{ label: 'Layanan IGD', value: 'Siaga 24 Jam' }
				],
				primaryAction: { label: 'Buka Layanan Kesehatan', targetRoute: '/layanan' },
				secondaryAction: { label: 'Dokumen Protokol BPBD', targetRoute: '/ppid' },
				image: PORTAL_PHOTOS.mppService,
				imageAlt: 'Loket layanan publik dan bantuan informasi kesehatan Provinsi Sulawesi Tengah'
			},
			'hero-editorial': {
				id: 't4-hero-editorial',
				type: 'hero-editorial',
				eyebrow: 'Kesiapsiagaan & Kesehatan Daerah · 24 Jam',
				title: 'Jaminan Akses Medis Merata & Respon Cepat Kebencanaan 13 Kab/Kota',
				summary:
					'Sinergi RSUD Undata Palu, RSUD Madani, ambulans PSC 119, dan posko BPBD provinsi untuk melindungi keselamatan warga tanpa hambatan administrasi darurat.',
				image: PORTAL_PHOTOS.civicHall,
				imageAlt:
					'Pusat koordinasi pemerintahan dan layanan warga Provinsi Sulawesi Tengah di Palu',
				facts: [
					{ label: 'Rumah Sakit Provinsi', value: 'RSUD Undata & Madani' },
					{ label: 'Respon Ambulans', value: 'PSC 119 · 24 Jam' },
					{ label: 'Cakupan UHC Daerah', value: '98,4% Penduduk' }
				],
				primaryAction: { label: 'Cek Prosedur Layanan', targetRoute: '/layanan' }
			},
			'metric-strip': {
				id: 't4-metric-strip',
				type: 'metric-strip',
				eyebrow: 'Kinerja Perlindungan Warga · 2026',
				title: 'Indikator Kesiapan Kesehatan & Tanggap Darurat',
				metrics: [
					{
						value: '98,4%',
						label: 'Cakupan Jaminan UHC',
						detail: 'Aktif bagi pemegang KTP Sulawesi Tengah'
					},
					{
						value: '24 Jam',
						label: 'Operasional 112 & 119',
						detail: 'Bebas pulsa dari seluruh operator seluler'
					},
					{
						value: '1×24 Jam',
						label: 'Respon Rujukan Poli',
						detail: 'Terintegrasi dengan Puskesmas 13 Kab/Kota'
					},
					{
						value: 'Rp 890 M',
						label: 'Alokasi Kesehatan',
						detail: 'Peralatan medis RSUD Undata & BERANI Sehat'
					}
				]
			},
			'split-feature': {
				id: 't4-split-feature',
				type: 'split-feature',
				mediaPosition: 'left',
				indexLabel: '01.',
				eyebrow: 'Tanpa Penolakan Darurat',
				title: 'Aktivasi cepat BERANI Sehat dan layanan rujukan berjenjang yang jelas',
				paragraphs: [
					'Dalam kondisi gawat darurat, pasien berhak langsung ditangani di Instalasi Gawat Darurat (IGD) RSUD Undata Palu tanpa menunggu kelengkapan berkas rujukan. Verifikasi domisili dilakukan secara paralel oleh petugas jaminan.',
					'Untuk pemeriksaan rawat jalan terencana, warga cukup membawa surat rujukan elektronik dari Puskesmas/FKTP agar tidak mengantre lama di loket pendaftaran.'
				],
				bullets: [
					'Penanganan IGD 24 jam tanpa uang muka bagi kondisi kegawatdaruratan medis.',
					'Integrasi data kependudukan mempermudah aktivasi kepesertaan JKN/BERANI Sehat.',
					'Saluran pengaduan cepat langsung ke loket mutu RSUD dan LaporSulteng.'
				],
				image: PORTAL_PHOTOS.viceGovernor,
				imageAlt: 'Wakil Gubernur Sulawesi Tengah berlatar belakang bidang kesehatan masyarakat',
				imageCaption:
					'Penguatan standar mutu rumah sakit provinsi dan deteksi dini kesehatan ibu-anak menjadi fokus utama 2026.',
				action: { label: 'Buka Direktori OPD Kesehatan', targetRoute: '/profil' }
			},
			'card-grid': {
				id: 't4-card-grid',
				type: 'card-grid',
				eyebrow: 'Kanal Bantuan & Keselamatan',
				title: 'Empat layanan inti kesehatan dan kesiapsiagaan daerah',
				subtitle: 'Simpan nomor darurat resmi berikut agar cepat dihubungi saat dibutuhkan.',
				columns: 4,
				cards: [
					{
						index: '01',
						title: 'RSUD Undata Palu',
						body: 'Rumah sakit rujukan utama kelas B pendidikan untuk layanan dokter spesialis, rawat inap, dan IGD 24 jam.',
						meta: 'Jl. Trans Sulawesi · Palu'
					},
					{
						index: '02',
						title: 'PSC 119 Medis',
						body: 'Layanan panggilan darurat medis, konsultasi pertolongan pertama, dan pengerahan ambulans terpadu.',
						meta: 'Call 119 · Gratis 24 Jam'
					},
					{
						index: '03',
						title: 'Siaga Bencana 112',
						body: 'Pusat komando darurat banjir Sungai Palu–Gumbasa, gempa bumi, longsor, dan penyelamatan warga.',
						meta: 'Call 112 · BPBD Sulteng'
					},
					{
						index: '04',
						title: 'Pemutakhiran DTKS',
						body: 'Usulan verifikasi data penerima bantuan iuran kesehatan dan jaring pengaman sosial melalui kelurahan.',
						meta: 'Dinas Sosial Sulteng'
					}
				]
			},
			'process-steps': {
				id: 't4-process-steps',
				type: 'process-steps',
				eyebrow: 'Panduan Rujukan Rawat Jalan',
				title: 'Langkah pemeriksaan di RSUD Undata Palu tanpa antre berulang',
				subtitle: 'Ikuti alur rujukan berjenjang untuk mempercepat layanan poli spesialis.',
				steps: [
					{
						number: '01',
						title: 'Rujukan dari Puskesmas',
						duration: 'Hari Sebelumnya',
						description:
							'Dapatkan rujukan elektronik dari Puskesmas atau klinik FKTP sesuai indikasi medis dokter.'
					},
					{
						number: '02',
						title: 'Cek Jadwal Poli Spesialis',
						duration: '5 Menit',
						description:
							'Pastikan hari praktik dokter spesialis dan ketersediaan kuota poli sebelum berangkat dari kabupaten.'
					},
					{
						number: '03',
						title: 'Registrasi KTP & JKN',
						duration: '15 Menit',
						description:
							'Tunjukkan KTP-el Sulawesi Tengah dan nomor BPJS/BERANI Sehat pada loket pendaftaran terpadu.'
					},
					{
						number: '04',
						title: 'Pemeriksaan & Obat',
						duration: 'Sesuai Poli',
						description:
							'Ikuti pemeriksaan spesialis; pengambilan obat dan jadwal kontrol dicatat langsung pada ringkasan pasien.'
					}
				]
			},
			'data-table': {
				id: 't4-data-table',
				type: 'data-table',
				eyebrow: 'Direktori Kanal Darurat & Kesehatan',
				title: 'Daftar layanan rujukan, hotline darurat, dan jam operasional',
				subtitle: 'Data resmi terverifikasi Dinas Kesehatan dan BPBD Provinsi Sulawesi Tengah.',
				columns: [
					{ key: 'kanal', label: 'Unit / Kanal Layanan', align: 'left' },
					{ key: 'kontak', label: 'Nomor / Akses', align: 'left', numeric: true },
					{ key: 'jam', label: 'Jam Layanan', align: 'center' },
					{ key: 'biaya', label: 'Tarif Resmi', align: 'right' }
				],
				rows: [
					{
						kanal: 'Call Center Darurat Terpadu',
						kontak: '112',
						jam: '24 Jam / 7 Hari',
						biaya: 'Gratis (Rp 0)'
					},
					{
						kanal: 'Ambulans & Medis PSC',
						kontak: '119',
						jam: '24 Jam / 7 Hari',
						biaya: 'Gratis (Rp 0)'
					},
					{
						kanal: 'IGD RSUD Undata Palu',
						kontak: '(0451) 4908020',
						jam: '24 Jam / 7 Hari',
						biaya: 'Ditanggung JKN / UHC'
					},
					{
						kanal: 'Posko BPBD Sulawesi Tengah',
						kontak: '(0451) 421112',
						jam: '24 Jam Siaga',
						biaya: 'Gratis (Rp 0)'
					}
				],
				sourceNote:
					'Sumber: Dinas Kesehatan & BPBD Provinsi Sulawesi Tengah · Pemutakhiran Desember 2026.',
				csvFilename: 'kontak-darurat-kesehatan-sulteng-2026.csv'
			},
			'accordion-faq': {
				id: 't4-accordion-faq',
				type: 'accordion-faq',
				eyebrow: 'Informasi Penting Pasien & Warga',
				title: 'Pertanyaan seputar BERANI Sehat dan evakuasi darurat',
				summary:
					'Penjelasan cepat mengenai syarat domisili, layanan IGD, dan cara memperoleh dokumen peta evakuasi.',
				contactNote: 'Untuk situasi mengancam nyawa, segera hubungi 112 atau 119 terlebih dahulu.',
				items: [
					{
						id: 'faq-kes-1',
						question:
							'Apakah warga dengan BPJS menunggak tetap bisa dilayani dalam kondisi gawat darurat?',
						answer:
							'Dalam kondisi gawat darurat medis, IGD RSUD Undata wajib memberikan pertolongan pertama segera. Selanjutnya petugas loket BERANI Sehat membantu proses pengalihan kepesertaan sesuai kriteria domisili Sulawesi Tengah.'
					},
					{
						id: 'faq-kes-2',
						question: 'Apakah panggilan ke Call Center 112 dan PSC 119 dikenakan biaya pulsa?',
						answer:
							'Tidak. Panggilan ke nomor darurat 112 bebas pulsa bahkan saat kartu SIM berada pada kondisi tanpa saldo di seluruh wilayah jangkauan seluler.'
					},
					{
						id: 'faq-kes-3',
						question:
							'Di mana warga dapat mengunduh peta titik kumpul dan jalur evakuasi banjir Sungai Palu?',
						answer:
							'Dokumen prosedur peringatan dini dan peta titik kumpul darurat tersedia langsung pada blok unduhan di halaman ini serta kategori Informasi Serta-Merta pada menu PPID.'
					}
				]
			},
			'statement-quote': {
				id: 't4-statement-quote',
				type: 'statement-quote',
				eyebrow: 'Maklumat Keselamatan Warga',
				quote:
					'Pelayanan kesehatan dan tanggap bencana tidak boleh terhambat oleh prosedur yang rumit. Keselamatan warga selalu menjadi prioritas pertama sebelum urusan berkas.',
				speaker: 'dr. Reny A. Lamadjido, Sp.PK., M.Kes.',
				role: 'Wakil Gubernur Provinsi Sulawesi Tengah',
				context: 'Peninjauan Kesiapan IGD & Posko Siaga 112 · Palu 2026',
				portrait: PORTAL_PHOTOS.viceGovernor,
				portraitAlt: 'Potret resmi Wakil Gubernur Provinsi Sulawesi Tengah'
			},
			'document-list': {
				id: 't4-document-list',
				type: 'document-list',
				eyebrow: 'Informasi Serta-Merta · UU KIP Pasal 10',
				title: 'Panduan evakuasi bencana & standar layanan RSUD provinsi',
				subtitle: 'Simpan berkas panduan resmi berikut untuk kesiapsiagaan keluarga Anda.',
				documents: [
					{
						id: 'doc-kes-1',
						code: 'PPID-2026-023',
						title: 'Prosedur Peringatan Dini Banjir Sungai Palu–Gumbasa & Jalur Evakuasi',
						format: 'PDF',
						sizeLabel: '3,1 MB',
						updatedAt: '21 Des 2026',
						unit: 'BPBD Provinsi Sulawesi Tengah',
						summary:
							'Peta titik kumpul darurat, nomor posko siaga 24 jam, dan tas siaga bencana keluarga.',
						filename: 'PPID-2026-023-Protokol-Evakuasi-BPBD.txt',
						content:
							'PROSEDUR PERINGATAN DINI & EVAKUASI BPBD SULAWESI TENGAH\nHotline 24 Jam: 112\nAmbulans Medis: 119\n'
					},
					{
						id: 'doc-kes-2',
						code: 'DINKES-UHC-2026',
						title: 'Panduan Aktivasi Layanan Kesehatan BERANI Sehat & Rujukan RSUD Undata',
						format: 'PDF',
						sizeLabel: '1,3 MB',
						updatedAt: '16 Des 2026',
						unit: 'Dinas Kesehatan Prov. Sulawesi Tengah',
						summary:
							'Syarat KTP/KK domisili, alur rujukan Puskesmas, dan kontak pendamping pasien di rumah sakit.',
						filename: 'DINKES-UHC-2026-Panduan-BERANI-Sehat.txt',
						content:
							'PANDUAN LAYANAN BERANI SEHAT SULAWESI TENGAH\nRSUD Undata Palu & RSUD Madani\nTarif Peserta JKN/UHC: Rp 0\n'
					}
				]
			},
			'media-gallery': {
				id: 't4-media-gallery',
				type: 'media-gallery',
				eyebrow: 'Dokumentasi Layanan & Kesiapsiagaan',
				title: 'Aktivitas loket publik, posko lapangan, dan koordinasi darurat',
				subtitle: 'Dokumentasi resmi kesiapan personel pelayanan dasar Provinsi Sulawesi Tengah.',
				items: [
					{
						id: 'gal-kes-1',
						src: PORTAL_PHOTOS.mppService,
						alt: 'Loket layanan publik terpadu melayani warga dengan ramah',
						title: 'Loket Layanan Bantuan Warga',
						caption:
							'Pendampingan aktivasi jaminan kesehatan dan layanan kependudukan terpadu di MPP Kota Palu.',
						credit: 'Diskominfo Santik Sulteng'
					},
					{
						id: 'gal-kes-2',
						src: PORTAL_PHOTOS.fieldInspection,
						alt: 'Tim lapangan memeriksa peta wilayah dan titik rawan',
						title: 'Pemantauan Titik Rawan Lapangan',
						caption:
							'Koordinasi peta jalur evakuasi dan akses alat berat pada koridor pegunungan dan lembah.',
						credit: 'BPBD Sulteng'
					},
					{
						id: 'gal-kes-3',
						src: PORTAL_PHOTOS.civicHall,
						alt: 'Kompleks Kantor Gubernur Provinsi Sulawesi Tengah',
						title: 'Pusat Koordinasi Lintas OPD',
						caption:
							'Sinergi 49 perangkat daerah dan 13 kabupaten/kota dalam respon layanan darurat 112.',
						credit: 'Humas Prov. Sulteng'
					},
					{
						id: 'gal-kes-4',
						src: PORTAL_PHOTOS.umkmSummit,
						alt: 'Forum koordinasi pelayanan publik lintas instansi',
						title: 'Forum Evaluasi Mutu Layanan',
						caption:
							'Evaluasi berkala standar waktu tunggu dan indeks kepuasan masyarakat Sulawesi Tengah.',
						credit: 'Biro Organisasi Setda'
					}
				]
			},
			'cta-banner': {
				id: 't4-cta-banner',
				type: 'cta-banner',
				eyebrow: 'Perlindungan 24 Jam · Tanpa Login',
				mutedHeadline: 'Butuh panduan rujukan atau ingin melapor kendala layanan?',
				primaryHeadline: 'Akses standar layanan kesehatan atau hubungi LaporSulteng sekarang.',
				description:
					'Seluruh keluhan mutu layanan rumah sakit provinsi maupun kebutuhan informasi darurat diproses terbuka dengan jaminan kerahasiaan identitas pelapor.',
				serviceMeta: 'Darurat 112 · Ambulans 119 · RSUD Undata Palu 24 Jam',
				primaryAction: { label: 'Lihat Layanan Kesehatan', targetRoute: '/layanan' },
				secondaryAction: { label: 'Buat Laporan Anonim', targetRoute: '/ppid' }
			}
		}
	}
] as const;

export const INFORMATIVE_TOPIC_PACKS: readonly InformativeTopicPack[] =
	BASE_INFORMATIVE_TOPIC_PACKS.map((pack) => {
		const extra = EXTRA_TOPIC_BLOCKS_BY_ID[pack.id];
		if (!extra) {
			throw new Error(`Missing extra topic blocks for "${pack.id}"`);
		}
		return {
			...pack,
			blocks: {
				...pack.blocks,
				...extra
			}
		};
	});

/**
 * Curated canonical showcase block for every single one of the 22 block types,
 * mixing diverse topics so the `/blok` showcase page feels rich, varied, and authentic.
 */
export function getAllShowcaseBlocks(): Array<{
	meta: PageBlockCatalogEntry;
	block: PageBlock;
	sourceTopicLabel: string;
}> {
	const topicByType: Record<PageBlockType, number> = {
		'hero-split': 0,
		'hero-editorial': 1,
		'metric-strip': 0,
		'split-feature': 2,
		'card-grid': 0,
		'process-steps': 2,
		'data-table': 1,
		'accordion-faq': 3,
		'statement-quote': 0,
		'document-list': 3,
		'media-gallery': 2,
		'cta-banner': 1,
		'text-editorial-lead': 0,
		'text-two-column': 1,
		'text-sidebar-notes': 2,
		'text-numbered-brief': 3,
		'news-featured-split': 2,
		'news-editorial-grid': 0,
		'news-popular-ranked': 1,
		'news-compact-wire': 3,
		'team-portrait-grid': 0,
		'team-directory-roster': 2
	};

	return PAGE_BLOCK_CATALOG.map((meta) => {
		const pack = INFORMATIVE_TOPIC_PACKS[topicByType[meta.type]] ?? INFORMATIVE_TOPIC_PACKS[0]!;
		return {
			meta,
			block: {
				...pack.blocks[meta.type],
				id: `showcase-${meta.type}`
			},
			sourceTopicLabel: pack.label
		};
	});
}
