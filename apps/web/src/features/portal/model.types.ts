import type { ArticleBlock } from './model.article-blocks';

export type PortalRoute =
	| '/'
	| '/profil'
	| '/layanan'
	| '/berita'
	| '/acara'
	| '/media'
	| '/transparansi'
	| '/ppid'
	| '/blok'
	| '/halaman';

export interface HeroSlide {
	id: string;
	index: string;
	kicker: string;
	title: string;
	summary: string;
	ctaLabel: string;
	targetRoute: PortalRoute;
	image: string;
	imageAlt: string;
}

export type ServiceCategory =
	| 'Semua Layanan'
	| 'Pajak & Kendaraan'
	| 'Pendidikan & Beasiswa'
	| 'Kesehatan & Sosial'
	| 'Pekerjaan & Vokasi'
	| 'Perizinan & UMKM'
	| 'Transportasi & Kependudukan'
	| 'Pengaduan';

export type CitizenPersona =
	'Semua Warga' | 'Warga Umum' | 'Pelaku Usaha' | 'Pencari Kerja' | 'Pelajar & Mahasiswa';

export type LifeEventStage =
	| 'Semua Kebutuhan'
	| 'Pajak & Kendaraan'
	| 'Sekolah & Kuliah'
	| 'Kesehatan & Bantuan'
	| 'Cari Kerja & Keterampilan'
	| 'Memulai Usaha'
	| 'Transportasi & Identitas'
	| 'Lapor Masalah';

export interface PublicServiceItem {
	id: string;
	index: string;
	title: string;
	category: Exclude<ServiceCategory, 'Semua Layanan'>;
	lifeEvent: Exclude<LifeEventStage, 'Semua Kebutuhan'>;
	personas: Exclude<CitizenPersona, 'Semua Warga'>[];
	jurisdiction: 'Kewenangan Provinsi' | 'Rujukan Satu Pintu (Kab/Kota)';
	jurisdictionNote: string;
	sla: string;
	fee: string;
	channel: string;
	summary: string;
	requirements: string[];
	procedures: string[];
	serviceProduct: string;
	complaintChannel: string;
	agency: string;
	actionLabel: string;
	featured?: boolean;
}

export type NewsCategory = 'Semua' | 'Berita' | 'Pelatihan' | 'Pengumuman';

export interface NewsArticle {
	id: string;
	title: string;
	category: Exclude<NewsCategory, 'Semua'>;
	date: string;
	readTime: string;
	author: string;
	excerpt: string;
	body: string[];
	blocks?: ArticleBlock[];
	image?: string;
	imageAlt?: string;
	featured?: boolean;
}

export interface AgendaItem {
	id: string;
	date: string;
	month: string;
	title: string;
	location: string;
	organizer: string;
	quota: string;
	description: string;
}

export interface FiscalSubProgram {
	name: string;
	allocatedT: string;
	realizedT: string;
	percent: number;
}

export interface ApbdSector {
	id: string;
	code: string;
	title: string;
	allocatedBillion: number;
	realizedBillion: number;
	summary: string;
	auditNote: string;
	documentRef: string;
	subPrograms: FiscalSubProgram[];
}

export type UmkmCategory =
	'Semua Produk' | 'Wastra & Kerajinan' | 'Kuliner & Olahan' | 'Komoditas Unggulan';

export interface UmkmProduct {
	id: string;
	name: string;
	category: Exclude<UmkmCategory, 'Semua Produk'>;
	producer: string;
	region: string;
	nibStatus: string;
	priceRange: string;
	description: string;
	contactHandle: string;
	image?: string;
	imageAlt?: string;
	code: string;
}

export type PpidClassification =
	| 'Semua Dokumen'
	| 'Informasi Berkala'
	| 'Informasi Setiap Saat'
	| 'Informasi Serta-Merta'
	| 'Informasi Dikecualikan';

export interface PpidDocument {
	id: string;
	code: string;
	title: string;
	classification: Exclude<PpidClassification, 'Semua Dokumen'>;
	year: string;
	unit: string;
	fileSize: string;
	summary: string;
	legalBasis: string;
}

export interface ServiceTicket {
	code: string;
	applicantName: string;
	requestType: string;
	submittedAt: string;
	status: string;
	unit: string;
	note: string;
	isAnonymous?: boolean;
	isConfidential?: boolean;
	location?: string;
	officerName?: string;
	slaDeadline?: string;
}

export interface LeaderProfile {
	id: string;
	role: string;
	name: string;
	term: string;
	portrait: string;
	portraitAlt: string;
	education: string;
	previousRole: string;
	statement: string;
}

export type OpdCluster =
	'Semua Unit' | 'Sekretariat & Pengawasan' | 'Pelayanan Dasar' | 'Ekonomi & Infrastruktur';

export interface OpdAgency {
	id: string;
	code: string;
	name: string;
	cluster: Exclude<OpdCluster, 'Semua Unit'>;
	headName: string;
	address: string;
	phone: string;
	serviceCount: number;
	mandate: string;
}

export interface HistoryMilestone {
	year: string;
	title: string;
	summary: string;
}

export type MediaKindFilter = 'Semua Media' | 'Video Kegiatan' | 'Foto Kegiatan';

export type MediaTopic =
	'Semua Bidang' | 'Pembangunan' | 'Pelayanan Publik' | 'UMKM & Ekonomi' | 'Sosial & Budaya';

export interface VideoScene {
	label: string;
	caption: string;
	image: string;
	imageAlt: string;
}

export interface ActivityVideo {
	id: string;
	code: string;
	title: string;
	topic: Exclude<MediaTopic, 'Semua Bidang'>;
	date: string;
	durationSec: number;
	durationLabel: string;
	location: string;
	organizer: string;
	speaker: string;
	summary: string;
	poster: string;
	posterAlt: string;
	scenes: VideoScene[];
}

export interface ActivityPhoto {
	id: string;
	code: string;
	title: string;
	topic: Exclude<MediaTopic, 'Semua Bidang'>;
	date: string;
	location: string;
	organizer: string;
	photographer: string;
	frameCount: number;
	caption: string;
	image: string;
	imageAlt: string;
}

export interface EmergencyAlert {
	id: string;
	level: 'Waspada' | 'Siaga' | 'Informasi';
	category: string;
	title: string;
	summary: string;
	affectedAreas: string;
	updatedAt: string;
	sourceAgency: string;
	legalBasis: string;
	actionSteps: string[];
	evacuationPoints: string[];
	hotlines: ReadonlyArray<{ label: string; number: string; note: string }>;
}

export interface DailyEssentialPulse {
	weather: {
		location: string;
		tempC: number;
		condition: string;
		humidity: string;
		windKmh: string;
		advisory: string;
	};
	floodMonitor: {
		station: string;
		waterLevelCm: number;
		status: 'Normal' | 'Waspada' | 'Siaga';
		updatedAt: string;
		note: string;
	};
	staplePrices: ReadonlyArray<{
		commodity: string;
		price: string;
		trend: string;
		market: string;
	}>;
	counterStatus: {
		statusLabel: string;
		hoursToday: string;
		holidayNotice: string;
	};
}

export interface PopularSearchTag {
	label: string;
	query: string;
}

export interface JdihRegulation {
	id: string;
	number: string;
	type: 'Perda' | 'Pergub' | 'Raperda';
	year: string;
	title: string;
	status: 'Berlaku' | 'Uji Publik' | 'Diubah Sebagian';
	topic: string;
	summary: string;
	keyPoints: string[];
	effectiveDate: string;
	unit: string;
}

export interface LpseTender {
	id: string;
	code: string;
	packageName: string;
	agency: string;
	method: string;
	hpsBillion: string;
	contractValue: string;
	winner: string;
	status: 'Pelaksanaan Kontrak' | 'Evaluasi Penawaran' | 'Selesai Diaudit';
	year: string;
}

export interface OpenDataset {
	id: string;
	code: string;
	title: string;
	domain: 'Demografi' | 'Kesehatan' | 'Ekonomi & Pangan' | 'Infrastruktur' | 'Kinerja Layanan';
	updatedAt: string;
	format: 'CSV' | 'CSV & XLSX';
	rowCount: string;
	agency: string;
	summary: string;
	headers: string[];
	rows: string[][];
}

export interface AuditedFinancialReport {
	id: string;
	code: string;
	title: string;
	period: string;
	auditorOpinion: string;
	summary: string;
	highlights: ReadonlyArray<{ label: string; value: string }>;
}

export interface PolicyConsultation {
	id: string;
	code: string;
	title: string;
	agency: string;
	deadline: string;
	status: 'Dibuka' | 'Tahap Rekap';
	summary: string;
	keyQuestions: string[];
	initialCommentCount: number;
}

export interface ConsultationComment {
	id: string;
	consultationId: string;
	authorName: string;
	organization: string;
	comment: string;
	submittedAt: string;
}

export interface NoWrongDoorCategory {
	id: string;
	label: string;
	routedUnit: string;
	jurisdictionNote: string;
	slaLabel: string;
	officerName: string;
	officerAddress: string;
}

export interface OfflineServiceCounter {
	id: string;
	name: string;
	region: string;
	address: string;
	hours: string;
	phone: string;
	assistedDigital: string;
	services: string;
}

export interface PortalNavigateTarget {
	to: PortalRoute;
	hash?: string;
	search?: {
		type?: string;
		video?: string;
		photo?: string;
	};
}

export type PortalNavigateFn = (routeOrTarget: PortalRoute | PortalNavigateTarget) => void;

export type PortalActiveModal =
	| { kind: 'service'; data: PublicServiceItem }
	| { kind: 'agenda'; data: AgendaItem }
	| { kind: 'umkm'; data: UmkmProduct }
	| { kind: 'document'; data: PpidDocument }
	| { kind: 'sectorDoc'; data: ApbdSector }
	| { kind: 'regulation'; data: JdihRegulation };
