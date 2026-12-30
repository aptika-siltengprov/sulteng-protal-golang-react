export type NavVariantId = 'priority-rail' | 'editorial-index';

export type NavMenuType = 'link' | 'dropdown' | 'mega';

export interface NavCta {
	label: string;
	href: string;
	visible: boolean;
}

export interface NavNestedChild {
	id: string;
	label: string;
	href: string;
}

export interface NavSubItem {
	id: string;
	label: string;
	description?: string;
	href: string;
	badge?: string;
	children?: NavNestedChild[];
}

export interface NavMegaColumn {
	id: string;
	title: string;
	items: NavSubItem[];
}

export interface NavMegaSpotlight {
	kicker: string;
	title: string;
	description: string;
	ctaLabel: string;
	href: string;
}

export interface NavMenuItem {
	id: string;
	label: string;
	href: string;
	type: NavMenuType;
	visible: boolean;
	description?: string;
	items?: NavSubItem[];
	columns?: NavMegaColumn[];
	spotlight?: NavMegaSpotlight;
}

export interface PublicPortalNavigation {
	variant: NavVariantId;
	cta: NavCta;
	menus: NavMenuItem[];
	updatedAt: string;
}

export interface PortalNavigationActor {
	id: string;
	displayName: string;
}

export interface AdminPortalNavigation {
	variant: NavVariantId;
	cta: NavCta;
	menus: NavMenuItem[];
	version: number;
	updatedAt: string;
	updatedBy: PortalNavigationActor | null;
}

export interface NavigationDraft {
	variant: NavVariantId;
	cta: NavCta;
	menus: NavMenuItem[];
}

export function toNavigationDraft(data: AdminPortalNavigation): NavigationDraft {
	return {
		variant: data.variant,
		cta: { ...data.cta },
		menus: structuredClone(data.menus)
	};
}

export interface NavVariantMeta {
	id: NavVariantId;
	index: string;
	name: string;
	shortName: string;
	pattern: string;
	summary: string;
	bestFor: string;
}

export interface OverflowPartition {
	visible: NavMenuItem[];
	overflow: NavMenuItem[];
}

export interface MenuSearchHit {
	id: string;
	label: string;
	href: string;
	path: string;
	description?: string;
	rootMenuId: string;
}

export interface MenuStats {
	totalTopMenus: number;
	visibleTopMenus: number;
	megaMenus: number;
	dropdownMenus: number;
	totalSubItems: number;
}

const EXTERNAL_URL_PATTERN = /^https?:\/\//i;

export function isExternalUrl(href: string): boolean {
	return EXTERNAL_URL_PATTERN.test(href.trim());
}

export const NAV_VARIANTS: ReadonlyArray<NavVariantMeta> = [
	{
		id: 'priority-rail',
		index: '01',
		name: 'Kinetic Priority+ Rail',
		shortName: '01 · Priority+ Rail',
		pattern: 'Adaptive Overflow + Morphing Mega-Stage',
		summary:
			'Rel magnetik halus yang otomatis memindahkan menu berlebih ke laci "Lainnya" agar tidak pernah turun baris, lengkap dengan panggung mega-menu lebar.',
		bestFor: '5–15 menu top-level dengan mega-menu mendalam'
	},
	{
		id: 'editorial-index',
		index: '04',
		name: 'Editorial Master Index',
		shortName: '04 · Master Index',
		pattern: 'Minimal Topbar + Full-Canvas Animated Directory',
		summary:
			'Topbar editorial minimalis yang membuka indeks layar penuh dua panel (daftar menu di kiri, kolom mega-menu & sub-level 3 di kanan) dengan filter langsung.',
		bestFor: 'Skala CMS tak terbatas (10–30+ menu & ratusan sub-menu)'
	}
];

export const PORTAL_ROUTE_OPTIONS: ReadonlyArray<{
	value: string;
	label: string;
}> = [
	{ value: '/', label: 'Beranda (/)' },
	{ value: '/profil', label: 'Profil & Pemerintahan (/profil)' },
	{ value: '/layanan', label: 'Layanan Publik (/layanan)' },
	{ value: '/berita', label: 'Berita & Partisipasi (/berita)' },
	{ value: '/acara', label: 'Agenda & Acara Daerah (/acara)' },
	{ value: '/media', label: 'Media & Galeri (/media)' },
	{ value: '/transparansi', label: 'Transparansi & Data (/transparansi)' },
	{ value: '/ppid', label: 'PPID & Pengaduan (/ppid)' },
	{ value: '/halaman', label: 'Halaman Dinamis — Acak (/halaman)' },
	{ value: '/blok', label: 'Katalog Semua Blok (/blok)' },
	{ value: '/transparansi#lpse', label: 'Pengadaan LPSE (/transparansi#lpse)' },
	{ value: '/transparansi#satu-data', label: 'Satu Data CSV (/transparansi#satu-data)' },
	{ value: '/ppid#permohonan', label: 'Formulir SP4N & PPID (/ppid#permohonan)' }
];

export const DEFAULT_NAV_CTA: NavCta = {
	label: 'Lapor & PPID',
	href: '/ppid#permohonan',
	visible: true
};

export const DEFAULT_PORTAL_MENUS: NavMenuItem[] = [
	{
		id: 'menu-profil',
		label: 'Profil & Daerah',
		href: '/profil',
		type: 'mega',
		visible: true,
		description: 'Struktur kepemimpinan, 13 Kab/Kota, dan direktori 49 OPD Sulawesi Tengah.',
		columns: [
			{
				id: 'col-profil-gov',
				title: 'Pemerintahan Provinsi',
				items: [
					{
						id: 'sub-visi',
						label: 'Visi, Misi & RPJMD',
						description: 'Arah pembangunan jangka menengah Sulawesi Tengah 2025–2029.',
						href: '/profil'
					},
					{
						id: 'sub-pimpinan',
						label: 'Gubernur & Wakil Gubernur',
						description: 'Profil kepala daerah, LHKPN terbuka, dan agenda kerja.',
						href: '/profil',
						children: [
							{ id: 'nest-gub', label: 'Profil Gubernur', href: '/profil' },
							{ id: 'nest-wagub', label: 'Profil Wakil Gubernur', href: '/profil' },
							{ id: 'nest-sekda', label: 'Sekretariat Daerah', href: '/profil' }
						]
					},
					{
						id: 'sub-opd',
						label: 'Direktori 49 OPD & Biro',
						description: 'Alamat kantor, kontak resmi, dan tugas pokok perangkat daerah.',
						href: '/profil'
					}
				]
			},
			{
				id: 'col-profil-wilayah',
				title: 'Wilayah & Geografi',
				items: [
					{
						id: 'sub-kabkota',
						label: '13 Kabupaten & Kota',
						description: 'Palu, Donggala, Sigi, Parigi Moutong, Poso, hingga Morowali.',
						href: '/profil',
						children: [
							{ id: 'nest-palu', label: 'Kota Palu & Sigi', href: '/profil' },
							{ id: 'nest-morowali', label: 'Morowali & Morowali Utara', href: '/profil' },
							{ id: 'nest-banggai', label: 'Banggai Raya & Kepulauan', href: '/profil' }
						]
					},
					{
						id: 'sub-lambang',
						label: 'Sejarah & Lambang Daerah',
						description: 'Makna simbol Provinsi Sulawesi Tengah dan identitas resmi.',
						href: '/profil'
					},
					{
						id: 'sub-prestasi',
						label: 'Capaian & Penghargaan',
						description: 'Opini WTP BPK, evaluasi SPBE, dan keterbukaan informasi.',
						href: '/profil'
					}
				]
			}
		],
		spotlight: {
			kicker: 'Direktori Terpadu',
			title: 'Temukan 49 Perangkat Daerah & 13 Pemda',
			description:
				'Akses kontak resmi, jam layanan loket, serta pembagian kewenangan provinsi dan kabupaten/kota tanpa salah alamat.',
			ctaLabel: 'Buka Profil Daerah',
			href: '/profil'
		}
	},
	{
		id: 'menu-layanan',
		label: 'Layanan Publik',
		href: '/layanan',
		type: 'mega',
		visible: true,
		description:
			'Layanan berbasis siklus hidup warga dengan standar waktu, biaya, dan syarat jelas.',
		columns: [
			{
				id: 'col-layanan-warga',
				title: 'Kebutuhan Dasar Warga',
				items: [
					{
						id: 'sub-pajak',
						label: 'Pajak & Samsat Digital',
						description: 'Cek PKB, pengesahan STNK tahunan, dan pemutihan denda.',
						href: '/layanan',
						children: [
							{ id: 'nest-pkb', label: 'Info Pajak Kendaraan (PKB)', href: '/layanan' },
							{ id: 'nest-samsat', label: 'Jadwal Samsat Keliling', href: '/layanan' }
						]
					},
					{
						id: 'sub-pendidikan',
						label: 'Pendidikan & Beasiswa',
						description: 'PPDB SMA/SMK Negeri dan Beasiswa Berani Cerdas.',
						href: '/layanan'
					},
					{
						id: 'sub-kesehatan',
						label: 'Kesehatan & Rujukan RSUD',
						description: 'Antrean RSUD Undata, UHC BPJS, dan bantuan sosial.',
						href: '/layanan'
					}
				]
			},
			{
				id: 'col-layanan-usaha',
				title: 'Usaha, Kerja & Investasi',
				items: [
					{
						id: 'sub-oss',
						label: 'Perizinan OSS & NIB',
						description: 'Pendampingan izin usaha, sertifikasi halal, dan DPMPTSP.',
						href: '/layanan'
					},
					{
						id: 'sub-kerja',
						label: 'Lowongan & Pelatihan BLK',
						description: 'Kartu kuning AK-1, bursa kerja, dan sertifikasi vokasi gratis.',
						href: '/layanan'
					},
					{
						id: 'sub-transport',
						label: 'Transportasi & Identitas',
						description: 'Trayek angkutan antar kabupaten dan rujukan adminduk.',
						href: '/layanan'
					}
				]
			},
			{
				id: 'col-layanan-aduan',
				title: 'Perlindungan & Darurat',
				items: [
					{
						id: 'sub-sp4n',
						label: 'Pengaduan SP4N-LAPOR!',
						description: 'Kanal No Wrong Door untuk kendala layanan dan pungli.',
						href: '/ppid#permohonan'
					},
					{
						id: 'sub-kebencanaan',
						label: 'Siaga Bencana & 112',
						description: 'Panduan evakuasi BPBD, peta rawan, dan hotline 24 jam.',
						href: '/ppid'
					}
				]
			}
		],
		spotlight: {
			kicker: 'UU No. 25/2009',
			title: '6 Standar Wajib Tanpa Login',
			description:
				'Setiap layanan memuat syarat, prosedur, jangka waktu (SLA), tarif resmi, dan saluran aduan secara terbuka.',
			ctaLabel: 'Jelajahi Semua Layanan',
			href: '/layanan'
		}
	},
	{
		id: 'menu-transparansi',
		label: 'Transparansi',
		href: '/transparansi',
		type: 'mega',
		visible: true,
		description: 'APBD terbuka, regulasi JDIH, tender LPSE, dan dataset CSV Satu Data.',
		columns: [
			{
				id: 'col-trans-anggaran',
				title: 'Keuangan & Anggaran',
				items: [
					{
						id: 'sub-apbd',
						label: 'Realisasi APBD 2026',
						description: 'Rincian alokasi dan serapan anggaran per sektor prioritas.',
						href: '/transparansi'
					},
					{
						id: 'sub-lkpd',
						label: 'Laporan Keuangan (LKPD WTP)',
						description: 'Dokumen audit BPK RI yang dapat diunduh publik.',
						href: '/transparansi'
					},
					{
						id: 'sub-lpse',
						label: 'Pengadaan & Tender LPSE',
						description: 'SIRUP, paket lelang aktif, dan realisasi kontrak daerah.',
						href: '/transparansi#lpse'
					}
				]
			},
			{
				id: 'col-trans-hukum',
				title: 'Hukum, Data & Ekonomi',
				items: [
					{
						id: 'sub-jdih',
						label: 'JDIH Produk Hukum Daerah',
						description: 'Pencarian Perda, Pergub, dan naskah akademik terbaru.',
						href: '/transparansi',
						children: [
							{ id: 'nest-perda', label: 'Peraturan Daerah (Perda)', href: '/transparansi' },
							{ id: 'nest-pergub', label: 'Peraturan Gubernur (Pergub)', href: '/transparansi' }
						]
					},
					{
						id: 'sub-satudata',
						label: 'Satu Data Sulteng (CSV)',
						description: 'Dataset statistik terbuka siap olah lintas instansi.',
						href: '/transparansi#satu-data'
					},
					{
						id: 'sub-umkm',
						label: 'Katalog UMKM Terverifikasi',
						description: 'Produk wastra, kuliner, dan komoditas unggulan ber-NIB.',
						href: '/transparansi'
					}
				]
			}
		],
		spotlight: {
			kicker: 'Data Terbuka',
			title: 'Periksa APBD & Unduh Dataset CSV',
			description:
				'Transparansi fiskal dan katalog produk hukum tersedia gratis dalam format ramah mesin tanpa registrasi.',
			ctaLabel: 'Buka Portal Transparansi',
			href: '/transparansi'
		}
	},
	{
		id: 'menu-berita',
		label: 'Berita & Agenda',
		href: '/berita',
		type: 'dropdown',
		visible: true,
		description: 'Siaran pers resmi, jadwal kegiatan daerah, dan konsultasi Raperda.',
		items: [
			{
				id: 'sub-siaran-pers',
				label: 'Siaran Pers & Berita Resmi',
				description: 'Kabar terkini kebijakan dan kegiatan perangkat daerah.',
				href: '/berita'
			},
			{
				id: 'sub-agenda',
				label: 'Agenda & Acara Daerah',
				description: 'Kalender pelatihan UMKM, uji publik Raperda, klinik OSS & pameran budaya.',
				href: '/acara',
				children: [
					{
						id: 'nest-acara-semua',
						label: 'Semua Kalender Acara (/acara)',
						href: '/acara'
					},
					{
						id: 'nest-acara-umkm',
						label: 'Workshop e-Katalog & UMKM',
						href: '/acara/agenda-digital-marketing'
					},
					{
						id: 'nest-acara-raperda',
						label: 'Forum Uji Publik Raperda',
						href: '/acara/agenda-konsultasi-raperda'
					}
				]
			},
			{
				id: 'sub-konsultasi',
				label: 'Uji Publik & Konsultasi Raperda',
				description: 'Kirim masukan warga terhadap rancangan peraturan daerah.',
				href: '/berita',
				children: [
					{ id: 'nest-raperda-aktif', label: 'Raperda Terbuka Saat Ini', href: '/berita' },
					{ id: 'nest-rekap-masukan', label: 'Rekap Tanggapan Publik', href: '/berita' }
				]
			}
		]
	},
	{
		id: 'menu-media',
		label: 'Media & Galeri',
		href: '/media',
		type: 'dropdown',
		visible: true,
		description: 'Dokumentasi video kegiatan, arsip foto resmi, dan infografis.',
		items: [
			{
				id: 'sub-video',
				label: 'Video Dokumentasi & Liputan',
				description: 'Rekaman kunjungan kerja, forum daerah, dan sosialisasi.',
				href: '/media'
			},
			{
				id: 'sub-foto',
				label: 'Galeri Foto Resmi',
				description: 'Arsip fotografi resolusi tinggi dengan keterangan pers.',
				href: '/media'
			},
			{
				id: 'sub-rilis-kit',
				label: 'Materi Publikasi & Identitas',
				description: 'Panduan logo resmi daerah dan bahan informasi warga.',
				href: '/media'
			}
		]
	},
	{
		id: 'menu-ppid',
		label: 'PPID & Aduan',
		href: '/ppid',
		type: 'dropdown',
		visible: true,
		description: 'Permohonan informasi publik, keberatan, dan pelacakan tiket.',
		items: [
			{
				id: 'sub-daftar-info',
				label: 'Daftar Informasi Publik (DIP)',
				description: 'Informasi berkala, serta-merta, dan tersedia setiap saat.',
				href: '/ppid'
			},
			{
				id: 'sub-form-ppid',
				label: 'Ajukan Permohonan Informasi',
				description: 'Tanggapan tertulis maksimal 10 hari kerja sesuai UU KIP.',
				href: '/ppid#permohonan'
			},
			{
				id: 'sub-lacak-tiket',
				label: 'Lacak Status Tiket Warga',
				description: 'Pantau disposisi SP4N dan permohonan PPID secara langsung.',
				href: '/ppid'
			}
		]
	},
	{
		id: 'menu-blok',
		label: 'Halaman & Blok',
		href: '/halaman',
		type: 'dropdown',
		visible: true,
		description:
			'Sistem blok modular untuk membangun halaman informatif dinamis dan katalog lengkap 22 blok.',
		items: [
			{
				id: 'sub-halaman-dinamis',
				label: 'Halaman Dinamis (Acak & Susun)',
				description: 'Campur dan acak blok modular menjadi halaman informasi penuh secara instan.',
				href: '/halaman'
			},
			{
				id: 'sub-semua-blok',
				label: 'Katalog Semua Blok (22 Modul)',
				description:
					'Halaman khusus menampilkan seluruh 22 blok desain halaman dalam tampilan langsung.',
				href: '/blok'
			}
		]
	},
	{
		id: 'menu-beranda',
		label: 'Beranda',
		href: '/',
		type: 'link',
		visible: true,
		description: 'Halaman utama portal Provinsi Sulawesi Tengah.'
	}
];

export const DEFAULT_PORTAL_NAVIGATION: PublicPortalNavigation = {
	variant: 'priority-rail',
	cta: DEFAULT_NAV_CTA,
	menus: DEFAULT_PORTAL_MENUS,
	updatedAt: '2026-12-30T00:00:00Z'
};

export const STRESS_TEST_EXTRA_MENUS: NavMenuItem[] = [
	{
		id: 'menu-investasi',
		label: 'Investasi & PTSP',
		href: '/layanan',
		type: 'mega',
		visible: true,
		description: 'Peluang investasi hilirisasi nikel, agromaritim, dan KEK Palu.',
		columns: [
			{
				id: 'col-inv-sektor',
				title: 'Sektor Unggulan',
				items: [
					{
						id: 'sub-inv-kek',
						label: 'Kawasan Ekonomi Khusus Palu',
						description: 'Insentif fiskal, logistik pelabuhan, dan lahan siap bangun.',
						href: '/layanan'
					},
					{
						id: 'sub-inv-agro',
						label: 'Agromaritim & Kakao',
						description: 'Sentra pengolahan kakao, kelapa dalam, dan perikanan tangkap.',
						href: '/transparansi'
					}
				]
			},
			{
				id: 'col-inv-izin',
				title: 'Layanan Investor',
				items: [
					{
						id: 'sub-inv-klinik',
						label: 'Klinik OSS & LKPM',
						description: 'Bantuan pelaporan kegiatan penanaman modal berkala.',
						href: '/layanan'
					},
					{
						id: 'sub-inv-peta',
						label: 'Peta Potensi & RTRW',
						description: 'Kesesuaian kegiatan pemanfaatan ruang provinsi.',
						href: '/transparansi'
					}
				]
			}
		],
		spotlight: {
			kicker: 'DPMPTSP Sulteng',
			title: 'Pendampingan Izin Berusaha Terpadu',
			description:
				'Konsultasi langsung tata ruang, insentif daerah, dan pelaporan LKPM bagi investor.',
			ctaLabel: 'Lihat Layanan Usaha',
			href: '/layanan'
		}
	},
	{
		id: 'menu-pariwisata',
		label: 'Pariwisata',
		href: '/media',
		type: 'dropdown',
		visible: true,
		description: 'Destinasi unggulan Kepulauan Togean, Lore Lindu, dan kalender budaya.',
		items: [
			{
				id: 'sub-par-togean',
				label: 'Kepulauan Togean & Bahari',
				description: 'Akses transportasi, konservasi terumbu karang, dan ekowisata.',
				href: '/media'
			},
			{
				id: 'sub-par-megalit',
				label: 'Lembah Megalit Lore Lindu',
				description: 'Warisan arkeologi Lembah Bada, Behoa, dan Napu.',
				href: '/media'
			},
			{
				id: 'sub-par-event',
				label: 'Kalender Festival Budaya',
				description: 'Festival Pesona Palu Nomoni, Pameran Wastra Donggala & agenda daerah.',
				href: '/acara'
			}
		]
	},
	{
		id: 'menu-infrastruktur',
		label: 'Infrastruktur',
		href: '/transparansi',
		type: 'dropdown',
		visible: true,
		description: 'Progres jalan provinsi, irigasi pertanian, dan pelabuhan regional.',
		items: [
			{
				id: 'sub-inf-jalan',
				label: 'Pemeliharaan Jalan Provinsi',
				description: 'Peta ruas mantap dan jadwal perbaikan koridor strategis.',
				href: '/transparansi'
			},
			{
				id: 'sub-inf-air',
				label: 'Sumber Daya Air & Irigasi',
				description: 'Monitoring bendung, jaringan irigasi, dan pengendali banjir.',
				href: '/transparansi'
			}
		]
	},
	{
		id: 'menu-pendidikan',
		label: 'Pendidikan',
		href: '/layanan',
		type: 'link',
		visible: true,
		description: 'Portal PPDB SMA/SMK dan Beasiswa Berani Cerdas.'
	},
	{
		id: 'menu-smart-province',
		label: 'Smart Province',
		href: '/transparansi#satu-data',
		type: 'link',
		visible: true,
		description: 'Integrasi SPBE, command center, dan layanan digital terpadu.'
	}
];

export function createMenuId(prefix: string): string {
	const rand = Math.random().toString(36).slice(2, 7);
	return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function computeVisibleMenus(
	items: ReadonlyArray<NavMenuItem>,
	itemWidths: ReadonlyArray<number>,
	availableWidth: number,
	gapPx = 20,
	overflowTriggerWidth = 112
): OverflowPartition {
	const visibleItems = items.filter((item) => item.visible);
	if (visibleItems.length === 0) {
		return { visible: [], overflow: [] };
	}

	const normalizedWidths = visibleItems.map((_, idx) => {
		const raw = itemWidths[idx];
		return typeof raw === 'number' && raw > 0 ? raw : 110;
	});

	const totalWidth =
		normalizedWidths.reduce((sum, w) => sum + w, 0) + Math.max(0, visibleItems.length - 1) * gapPx;

	if (totalWidth <= availableWidth) {
		return { visible: [...visibleItems], overflow: [] };
	}

	const budget = Math.max(0, availableWidth - overflowTriggerWidth - gapPx);
	const visible: NavMenuItem[] = [];
	const overflow: NavMenuItem[] = [];
	let used = 0;

	for (let i = 0; i < visibleItems.length; i += 1) {
		const item = visibleItems[i];
		const width = normalizedWidths[i];
		if (!item || width === undefined) continue;
		const widthWithGap = width + (visible.length > 0 ? gapPx : 0);
		if (visible.length === 0 && width <= availableWidth - overflowTriggerWidth) {
			visible.push(item);
			used += width;
		} else if (used + widthWithGap <= budget) {
			visible.push(item);
			used += widthWithGap;
		} else {
			overflow.push(...visibleItems.slice(i));
			break;
		}
	}

	return { visible, overflow };
}

export function estimateItemWidthPx(item: NavMenuItem): number {
	const charWidth = 7.8;
	const chevronSpace = item.type === 'link' ? 0 : 18;
	const horizontalPadding = 20;
	return Math.ceil(item.label.length * charWidth + chevronSpace + horizontalPadding);
}

export function countMenuStats(menus: ReadonlyArray<NavMenuItem>): MenuStats {
	let visibleTopMenus = 0;
	let megaMenus = 0;
	let dropdownMenus = 0;
	let totalSubItems = 0;

	for (const menu of menus) {
		if (menu.visible) visibleTopMenus += 1;
		if (menu.type === 'mega') {
			megaMenus += 1;
			for (const col of menu.columns ?? []) {
				for (const item of col.items) {
					totalSubItems += 1 + (item.children?.length ?? 0);
				}
			}
		} else if (menu.type === 'dropdown') {
			dropdownMenus += 1;
			for (const item of menu.items ?? []) {
				totalSubItems += 1 + (item.children?.length ?? 0);
			}
		}
	}

	return {
		totalTopMenus: menus.length,
		visibleTopMenus,
		megaMenus,
		dropdownMenus,
		totalSubItems
	};
}

export function addTopMenuItem(
	menus: ReadonlyArray<NavMenuItem>,
	draft: {
		label: string;
		href: string;
		type: NavMenuType;
		description?: string;
	}
): NavMenuItem[] {
	const trimmedLabel = draft.label.trim();
	if (!trimmedLabel) {
		throw new Error('Nama menu tidak boleh kosong.');
	}
	const safeHref = draft.href.trim() || '/';

	const newItem: NavMenuItem = {
		id: createMenuId('menu'),
		label: trimmedLabel,
		href: safeHref,
		type: draft.type,
		visible: true,
		description: draft.description?.trim() || undefined,
		...(draft.type === 'dropdown'
			? {
					items: [
						{
							id: createMenuId('sub'),
							label: `Ringkasan ${trimmedLabel}`,
							description: `Informasi utama untuk bagian ${trimmedLabel}.`,
							href: safeHref
						}
					]
				}
			: {}),
		...(draft.type === 'mega'
			? {
					columns: [
						{
							id: createMenuId('col'),
							title: 'Layanan Utama',
							items: [
								{
									id: createMenuId('sub'),
									label: `Panduan ${trimmedLabel}`,
									description: `Akses cepat ke kanal ${trimmedLabel}.`,
									href: safeHref
								}
							]
						},
						{
							id: createMenuId('col'),
							title: 'Informasi Terkait',
							items: [
								{
									id: createMenuId('sub'),
									label: 'Dokumen & Regulasi',
									description: 'Arsip keputusan dan panduan resmi.',
									href: '/transparansi'
								}
							]
						}
					],
					spotlight: {
						kicker: 'Akses Cepat',
						title: `Sorotan ${trimmedLabel}`,
						description: `Ringkasan layanan prioritas dan kontak resmi untuk ${trimmedLabel}.`,
						ctaLabel: `Buka ${trimmedLabel}`,
						href: safeHref
					}
				}
			: {})
	};

	return [...menus, newItem];
}

export function updateTopMenuItem(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	patch: Partial<
		Pick<NavMenuItem, 'label' | 'href' | 'type' | 'visible' | 'description' | 'spotlight'>
	>
): NavMenuItem[] {
	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;

		const nextLabel = patch.label !== undefined ? patch.label.trim() || menu.label : menu.label;
		const nextHref = patch.href !== undefined ? patch.href.trim() || '/' : menu.href;
		const nextType = patch.type ?? menu.type;

		const updated: NavMenuItem = {
			...menu,
			...patch,
			label: nextLabel,
			href: nextHref,
			type: nextType
		};

		if (nextType === 'dropdown' && (!updated.items || updated.items.length === 0)) {
			updated.items = [
				{
					id: createMenuId('sub'),
					label: `Ikhtisar ${nextLabel}`,
					description: `Halaman pengantar ${nextLabel}.`,
					href: nextHref
				}
			];
		}

		if (nextType === 'mega' && (!updated.columns || updated.columns.length === 0)) {
			updated.columns = [
				{
					id: createMenuId('col'),
					title: 'Kategori Utama',
					items:
						updated.items && updated.items.length > 0
							? updated.items
							: [
									{
										id: createMenuId('sub'),
										label: `Layanan ${nextLabel}`,
										description: `Kanal utama ${nextLabel}.`,
										href: nextHref
									}
								]
				}
			];
			if (!updated.spotlight) {
				updated.spotlight = {
					kicker: 'Sorotan Utama',
					title: nextLabel,
					description: updated.description || `Informasi terpadu untuk ${nextLabel}.`,
					ctaLabel: 'Buka Halaman',
					href: nextHref
				};
			}
		}

		return updated;
	});
}

export function updateMenuSpotlight(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	spotlight: NavMegaSpotlight | undefined
): NavMenuItem[] {
	return menus.map((menu) => (menu.id === menuId ? { ...menu, spotlight } : menu));
}

export function deleteTopMenuItem(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string
): NavMenuItem[] {
	return menus.filter((menu) => menu.id !== menuId);
}

export function reorderTopMenuItem(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	direction: 'up' | 'down'
): NavMenuItem[] {
	const index = menus.findIndex((item) => item.id === menuId);
	if (index === -1) return [...menus];
	const targetIndex = direction === 'up' ? index - 1 : index + 1;
	if (targetIndex < 0 || targetIndex >= menus.length) return [...menus];

	const next = [...menus];
	const [moved] = next.splice(index, 1);
	if (!moved) return [...menus];
	next.splice(targetIndex, 0, moved);
	return next;
}

export function addSubMenuItem(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	subItem: { label: string; href: string; description?: string }
): NavMenuItem[] {
	const label = subItem.label.trim();
	if (!label) {
		throw new Error('Nama sub-menu tidak boleh kosong.');
	}
	const newSub: NavSubItem = {
		id: createMenuId('sub'),
		label,
		href: subItem.href.trim() || '/',
		description: subItem.description?.trim() || undefined
	};

	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;
		return {
			...menu,
			items: [...(menu.items ?? []), newSub]
		};
	});
}

function applyLinkPatch<T extends { label: string; href: string }>(
	item: T,
	patch: NoInfer<Partial<T>>
): T {
	return {
		...item,
		...patch,
		label: patch.label !== undefined ? patch.label.trim() || item.label : item.label,
		href: patch.href !== undefined ? patch.href.trim() || '/' : item.href
	};
}

export function updateSubMenuItem(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	subItemId: string,
	patch: Partial<Pick<NavSubItem, 'label' | 'href' | 'description' | 'badge'>>
): NavMenuItem[] {
	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;
		return {
			...menu,
			items: (menu.items ?? []).map((sub) =>
				sub.id === subItemId ? applyLinkPatch(sub, patch) : sub
			)
		};
	});
}

export function deleteSubMenuItem(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	subItemId: string
): NavMenuItem[] {
	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;
		return {
			...menu,
			items: (menu.items ?? []).filter((sub) => sub.id !== subItemId)
		};
	});
}

export function addMegaColumn(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	title: string
): NavMenuItem[] {
	const trimmed = title.trim();
	if (!trimmed) {
		throw new Error('Judul kolom mega-menu tidak boleh kosong.');
	}

	const newCol: NavMegaColumn = {
		id: createMenuId('col'),
		title: trimmed,
		items: []
	};

	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;
		return {
			...menu,
			columns: [...(menu.columns ?? []), newCol]
		};
	});
}

export function updateMegaColumn(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	columnId: string,
	title: string
): NavMenuItem[] {
	const trimmed = title.trim();
	if (!trimmed) {
		throw new Error('Judul kolom mega-menu tidak boleh kosong.');
	}

	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;
		return {
			...menu,
			columns: (menu.columns ?? []).map((col) =>
				col.id === columnId ? { ...col, title: trimmed } : col
			)
		};
	});
}

export function deleteMegaColumn(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	columnId: string
): NavMenuItem[] {
	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;
		return {
			...menu,
			columns: (menu.columns ?? []).filter((col) => col.id !== columnId)
		};
	});
}

export function addMegaColumnItem(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	columnId: string,
	item: { label: string; href: string; description?: string }
): NavMenuItem[] {
	const trimmed = item.label.trim();
	if (!trimmed) {
		throw new Error('Nama item kolom tidak boleh kosong.');
	}
	const newItem: NavSubItem = {
		id: createMenuId('sub'),
		label: trimmed,
		href: item.href.trim() || '/',
		description: item.description?.trim() || undefined
	};

	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;
		return {
			...menu,
			columns: (menu.columns ?? []).map((col) =>
				col.id === columnId ? { ...col, items: [...col.items, newItem] } : col
			)
		};
	});
}

export function updateMegaColumnItem(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	columnId: string,
	itemId: string,
	patch: Partial<Pick<NavSubItem, 'label' | 'href' | 'description' | 'badge'>>
): NavMenuItem[] {
	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;
		return {
			...menu,
			columns: (menu.columns ?? []).map((col) =>
				col.id === columnId
					? {
							...col,
							items: col.items.map((sub) => (sub.id === itemId ? applyLinkPatch(sub, patch) : sub))
						}
					: col
			)
		};
	});
}

export function deleteMegaColumnItem(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	columnId: string,
	itemId: string
): NavMenuItem[] {
	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;
		return {
			...menu,
			columns: (menu.columns ?? []).map((col) =>
				col.id === columnId ? { ...col, items: col.items.filter((sub) => sub.id !== itemId) } : col
			)
		};
	});
}

export function addNestedChildItem(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	parentSubId: string,
	child: { label: string; href: string },
	columnId?: string
): NavMenuItem[] {
	const trimmed = child.label.trim();
	if (!trimmed) {
		throw new Error('Nama sub-item tingkat 3 tidak boleh kosong.');
	}

	const newChild: NavNestedChild = {
		id: createMenuId('nest'),
		label: trimmed,
		href: child.href.trim() || '/'
	};

	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;
		if (columnId) {
			return {
				...menu,
				columns: (menu.columns ?? []).map((col) =>
					col.id !== columnId
						? col
						: {
								...col,
								items: col.items.map((sub) =>
									sub.id === parentSubId
										? { ...sub, children: [...(sub.children ?? []), newChild] }
										: sub
								)
							}
				)
			};
		}
		return {
			...menu,
			items: (menu.items ?? []).map((sub) =>
				sub.id === parentSubId ? { ...sub, children: [...(sub.children ?? []), newChild] } : sub
			)
		};
	});
}

export function updateNestedChildItem(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	parentSubId: string,
	childId: string,
	patch: Partial<Pick<NavNestedChild, 'label' | 'href'>>,
	columnId?: string
): NavMenuItem[] {
	const applyPatch = (c: NavNestedChild): NavNestedChild =>
		c.id === childId ? applyLinkPatch(c, patch) : c;

	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;
		if (columnId) {
			return {
				...menu,
				columns: (menu.columns ?? []).map((col) =>
					col.id !== columnId
						? col
						: {
								...col,
								items: col.items.map((sub) =>
									sub.id === parentSubId
										? { ...sub, children: (sub.children ?? []).map(applyPatch) }
										: sub
								)
							}
				)
			};
		}
		return {
			...menu,
			items: (menu.items ?? []).map((sub) =>
				sub.id === parentSubId ? { ...sub, children: (sub.children ?? []).map(applyPatch) } : sub
			)
		};
	});
}

export function deleteNestedChildItem(
	menus: ReadonlyArray<NavMenuItem>,
	menuId: string,
	parentSubId: string,
	childId: string,
	columnId?: string
): NavMenuItem[] {
	return menus.map((menu) => {
		if (menu.id !== menuId) return menu;
		if (columnId) {
			return {
				...menu,
				columns: (menu.columns ?? []).map((col) =>
					col.id !== columnId
						? col
						: {
								...col,
								items: col.items.map((sub) =>
									sub.id === parentSubId
										? {
												...sub,
												children: (sub.children ?? []).filter((c) => c.id !== childId)
											}
										: sub
								)
							}
				)
			};
		}
		return {
			...menu,
			items: (menu.items ?? []).map((sub) =>
				sub.id === parentSubId
					? {
							...sub,
							children: (sub.children ?? []).filter((c) => c.id !== childId)
						}
					: sub
			)
		};
	});
}

export function filterMenuTree(
	menus: ReadonlyArray<NavMenuItem>,
	rawQuery: string
): MenuSearchHit[] {
	const query = rawQuery.trim().toLowerCase();
	if (!query) return [];

	const hits: MenuSearchHit[] = [];

	for (const menu of menus) {
		if (!menu.visible) continue;

		if (
			menu.label.toLowerCase().includes(query) ||
			(menu.description && menu.description.toLowerCase().includes(query))
		) {
			hits.push({
				id: menu.id,
				label: menu.label,
				href: menu.href,
				path: 'Menu Utama',
				description: menu.description,
				rootMenuId: menu.id
			});
		}

		for (const sub of menu.items ?? []) {
			if (
				sub.label.toLowerCase().includes(query) ||
				(sub.description && sub.description.toLowerCase().includes(query))
			) {
				hits.push({
					id: sub.id,
					label: sub.label,
					href: sub.href,
					path: menu.label,
					description: sub.description,
					rootMenuId: menu.id
				});
			}
			for (const nest of sub.children ?? []) {
				if (nest.label.toLowerCase().includes(query)) {
					hits.push({
						id: nest.id,
						label: nest.label,
						href: nest.href,
						path: `${menu.label} / ${sub.label}`,
						rootMenuId: menu.id
					});
				}
			}
		}

		for (const col of menu.columns ?? []) {
			for (const sub of col.items) {
				if (
					sub.label.toLowerCase().includes(query) ||
					col.title.toLowerCase().includes(query) ||
					(sub.description && sub.description.toLowerCase().includes(query))
				) {
					hits.push({
						id: sub.id,
						label: sub.label,
						href: sub.href,
						path: `${menu.label} / ${col.title}`,
						description: sub.description,
						rootMenuId: menu.id
					});
				}
				for (const nest of sub.children ?? []) {
					if (nest.label.toLowerCase().includes(query)) {
						hits.push({
							id: nest.id,
							label: nest.label,
							href: nest.href,
							path: `${menu.label} / ${col.title} / ${sub.label}`,
							rootMenuId: menu.id
						});
					}
				}
			}
		}
	}

	return hits.slice(0, 14);
}

export function buildStressTestMenus(): NavMenuItem[] {
	return [...DEFAULT_PORTAL_MENUS, ...STRESS_TEST_EXTRA_MENUS];
}

export function serializeMenuConfig(menus: ReadonlyArray<NavMenuItem>): string {
	return JSON.stringify(menus, null, 2);
}

export function parseMenuConfig(rawJson: string): NavMenuItem[] {
	let parsed: unknown;
	try {
		parsed = JSON.parse(rawJson);
	} catch {
		throw new Error('Format JSON tidak valid. Periksa tanda kutip atau koma.');
	}

	if (!Array.isArray(parsed) || parsed.length === 0) {
		throw new Error('Konfigurasi menu harus berupa array JSON berisi minimal 1 menu.');
	}

	const validTypes: NavMenuType[] = ['link', 'dropdown', 'mega'];
	return parsed.map((entry, idx) => {
		if (!entry || typeof entry !== 'object') {
			throw new Error(`Item menu ke-${idx + 1} bukan objek valid.`);
		}
		const obj = entry as Record<string, unknown>;
		const label = typeof obj.label === 'string' ? obj.label.trim() : '';
		if (!label) {
			throw new Error(`Item menu ke-${idx + 1} wajib memiliki properti "label".`);
		}
		const type = validTypes.includes(obj.type as NavMenuType) ? (obj.type as NavMenuType) : 'link';
		const href = typeof obj.href === 'string' && obj.href.trim() ? obj.href.trim() : '/';
		const id = typeof obj.id === 'string' && obj.id.trim() ? obj.id : createMenuId('menu');

		return {
			id,
			label,
			href,
			type,
			visible: obj.visible !== false,
			description: typeof obj.description === 'string' ? obj.description : undefined,
			items: Array.isArray(obj.items) ? (obj.items as NavSubItem[]) : undefined,
			columns: Array.isArray(obj.columns) ? (obj.columns as NavMegaColumn[]) : undefined,
			spotlight:
				obj.spotlight && typeof obj.spotlight === 'object'
					? (obj.spotlight as NavMenuItem['spotlight'])
					: undefined
		};
	});
}

export function toggleNavVariant(current: NavVariantId): NavVariantId {
	return current === 'priority-rail' ? 'editorial-index' : 'priority-rail';
}
