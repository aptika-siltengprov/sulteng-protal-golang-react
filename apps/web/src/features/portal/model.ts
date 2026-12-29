import { NO_WRONG_DOOR_CATEGORIES } from './model.civic-data';
import type { PortalEvent } from './model.events-data';
import type {
	ActivityPhoto,
	ActivityVideo,
	ApbdSector,
	CitizenPersona,
	JdihRegulation,
	LifeEventStage,
	LpseTender,
	MediaKindFilter,
	MediaTopic,
	NewsArticle,
	NoWrongDoorCategory,
	OpdAgency,
	OpdCluster,
	OpenDataset,
	PortalRoute,
	PpidDocument,
	PublicServiceItem,
	ServiceCategory,
	ServiceTicket,
	UmkmProduct
} from './model.types';

export interface PortalSearchResult {
	id: string;
	type:
		| 'Layanan'
		| 'Acara'
		| 'Regulasi'
		| 'APBD'
		| 'Pengadaan'
		| 'Data'
		| 'PPID'
		| 'Profil'
		| 'Berita'
		| 'Media'
		| 'UMKM';
	title: string;
	meta: string;
	targetRoute: PortalRoute;
}

export interface PortalRouteMeta {
	route: PortalRoute;
	title: string;
	breadcrumbLabel: string;
}

export interface PpidRequestFormValues {
	fullName: string;
	email: string;
	phone: string;
	requestType: string;
	details: string;
	issueCategoryId?: string;
	location?: string;
	isAnonymous?: boolean;
	isConfidential?: boolean;
}

export interface PpidRequestFormErrors {
	fullName?: string;
	email?: string;
	phone?: string;
	location?: string;
	details?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[0-9+\-\s()]{9,18}$/;

export function resolvePortalRoute(rawPath: string): PortalRoute {
	const cleaned = rawPath.trim().toLowerCase().replace(/\/+$/, '') || '/';
	if (cleaned === '/profil' || cleaned.startsWith('/profil/')) return '/profil';
	if (cleaned === '/layanan' || cleaned.startsWith('/layanan/')) return '/layanan';
	if (cleaned === '/berita' || cleaned.startsWith('/berita/')) return '/berita';
	if (cleaned === '/acara' || cleaned.startsWith('/acara/')) return '/acara';
	if (cleaned === '/media' || cleaned.startsWith('/media/')) return '/media';
	if (cleaned === '/transparansi' || cleaned.startsWith('/transparansi/')) return '/transparansi';
	if (cleaned === '/ppid' || cleaned.startsWith('/ppid/')) return '/ppid';
	if (cleaned === '/blok' || cleaned.startsWith('/blok/')) return '/blok';
	if (cleaned === '/halaman' || cleaned.startsWith('/halaman/')) return '/halaman';
	return '/';
}

export function getPortalPageMeta(route: PortalRoute): PortalRouteMeta {
	switch (route) {
		case '/profil':
			return {
				route,
				title: 'Profil, 13 Kab/Kota, Loket MPP & Privasi — sultengprov.go.id',
				breadcrumbLabel: 'Profil & Kontak'
			};
		case '/layanan':
			return {
				route,
				title: 'Layanan Publik Berbasis Kebutuhan — sultengprov.go.id',
				breadcrumbLabel: 'Layanan Publik'
			};
		case '/berita':
			return {
				route,
				title: 'Berita, Pengumuman & Uji Publik Kebijakan — sultengprov.go.id',
				breadcrumbLabel: 'Berita & Partisipasi'
			};
		case '/acara':
			return {
				route,
				title: 'Agenda & Acara Resmi Daerah — sultengprov.go.id',
				breadcrumbLabel: 'Agenda & Acara'
			};
		case '/media':
			return {
				route,
				title: 'Media Kegiatan (Foto & Video) — sultengprov.go.id',
				breadcrumbLabel: 'Media & Kegiatan'
			};
		case '/transparansi':
			return {
				route,
				title: 'Transparansi APBD, JDIH, LPSE & Satu Data — sultengprov.go.id',
				breadcrumbLabel: 'Transparansi & Data'
			};
		case '/ppid':
			return {
				route,
				title: 'PPID, LaporSulteng (SP4N-LAPOR!) & Tiket — sultengprov.go.id',
				breadcrumbLabel: 'PPID & Pengaduan'
			};
		case '/blok':
			return {
				route,
				title: 'Katalog Semua Blok Halaman Dinamis — sultengprov.go.id',
				breadcrumbLabel: 'Semua Blok'
			};
		case '/halaman':
			return {
				route,
				title: 'Halaman Dinamis Berbasis Blok — sultengprov.go.id',
				breadcrumbLabel: 'Halaman Dinamis'
			};
		default:
			return {
				route: '/',
				title: 'sultengprov.go.id — Portal Resmi Pemerintah Provinsi Sulawesi Tengah',
				breadcrumbLabel: 'Beranda'
			};
	}
}

export function filterByCategory<T extends { category?: string; classification?: string }>(
	items: readonly T[],
	activeCategory: string,
	allLabel: string
): T[] {
	if (activeCategory === allLabel) {
		return [...items];
	}
	return items.filter(
		(item) => item.category === activeCategory || item.classification === activeCategory
	);
}

export function filterServices(
	services: readonly PublicServiceItem[],
	persona: CitizenPersona,
	lifeEvent: LifeEventStage,
	rawQuery = '',
	category: ServiceCategory = 'Semua Layanan'
): PublicServiceItem[] {
	const q = rawQuery.trim().toLowerCase();
	return services.filter((service) => {
		const personaMatch = persona === 'Semua Warga' || service.personas.includes(persona);
		if (!personaMatch) return false;

		const lifeEventMatch = lifeEvent === 'Semua Kebutuhan' || service.lifeEvent === lifeEvent;
		if (!lifeEventMatch) return false;

		const categoryMatch = category === 'Semua Layanan' || service.category === category;
		if (!categoryMatch) return false;

		if (!q) return true;
		const haystack = [
			service.title,
			service.category,
			service.lifeEvent,
			service.summary,
			service.agency,
			service.fee,
			service.serviceProduct,
			service.jurisdictionNote,
			...service.requirements
		]
			.join(' ')
			.toLowerCase();
		return haystack.includes(q);
	});
}

export function filterJdihRegulations(
	regulations: readonly JdihRegulation[],
	typeFilter: 'Semua Regulasi' | 'Perda' | 'Pergub' | 'Raperda',
	rawQuery = ''
): JdihRegulation[] {
	const q = rawQuery.trim().toLowerCase();
	return regulations.filter((reg) => {
		const typeMatch = typeFilter === 'Semua Regulasi' || reg.type === typeFilter;
		if (!typeMatch) return false;
		if (!q) return true;
		const haystack =
			`${reg.number} ${reg.type} ${reg.title} ${reg.topic} ${reg.summary} ${reg.unit}`.toLowerCase();
		return haystack.includes(q);
	});
}

export function filterMediaCollections(
	videos: readonly ActivityVideo[],
	photos: readonly ActivityPhoto[],
	kind: MediaKindFilter,
	topic: MediaTopic
): { videos: ActivityVideo[]; photos: ActivityPhoto[] } {
	const matchesTopic = (itemTopic: string) => topic === 'Semua Bidang' || itemTopic === topic;

	const filteredVideos =
		kind === 'Foto Kegiatan' ? [] : videos.filter((v) => matchesTopic(v.topic));
	const filteredPhotos =
		kind === 'Video Kegiatan' ? [] : photos.filter((p) => matchesTopic(p.topic));

	return {
		videos: filteredVideos,
		photos: filteredPhotos
	};
}

export function filterOpdAgencies(
	agencies: readonly OpdAgency[],
	cluster: OpdCluster,
	rawQuery = ''
): OpdAgency[] {
	const q = rawQuery.trim().toLowerCase();
	return agencies.filter((agency) => {
		const clusterMatch = cluster === 'Semua Unit' || agency.cluster === cluster;
		if (!clusterMatch) return false;
		if (!q) return true;
		const haystack =
			`${agency.code} ${agency.name} ${agency.headName} ${agency.mandate} ${agency.cluster}`.toLowerCase();
		return haystack.includes(q);
	});
}

export function formatDurationSeconds(totalSeconds: number): string {
	const safe = Math.max(0, Math.floor(totalSeconds));
	const mins = Math.floor(safe / 60);
	const secs = safe % 60;
	return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function searchPortalItems(
	rawQuery: string,
	services: readonly PublicServiceItem[],
	news: readonly NewsArticle[],
	documents: readonly PpidDocument[],
	umkm: readonly UmkmProduct[],
	videos: readonly ActivityVideo[] = [],
	photos: readonly ActivityPhoto[] = [],
	agencies: readonly OpdAgency[] = [],
	regulations: readonly JdihRegulation[] = [],
	tenders: readonly LpseTender[] = [],
	datasets: readonly OpenDataset[] = [],
	apbdSectors: readonly ApbdSector[] = [],
	events: readonly PortalEvent[] = []
): PortalSearchResult[] {
	const query = rawQuery.trim().toLowerCase();
	if (query.length < 2) {
		return [];
	}

	const results: PortalSearchResult[] = [];

	for (const service of services) {
		const haystack = [
			service.title,
			service.category,
			service.lifeEvent,
			service.summary,
			service.agency,
			service.serviceProduct,
			service.jurisdictionNote
		]
			.join(' ')
			.toLowerCase();
		if (haystack.includes(query)) {
			results.push({
				id: service.id,
				type: 'Layanan',
				title: service.title,
				meta: `${service.lifeEvent} · ${service.sla} · ${service.fee.split('(')[0]?.trim() ?? ''}`,
				targetRoute: '/layanan'
			});
		}
	}

	for (const event of events) {
		const haystack = [
			event.code,
			event.title,
			event.category,
			event.format,
			event.locationName,
			event.regency,
			event.organizer,
			event.summary,
			...event.tags,
			'acara agenda event jadwal pelatihan festival'
		]
			.join(' ')
			.toLowerCase();
		if (haystack.includes(query)) {
			results.push({
				id: event.id,
				type: 'Acara',
				title: event.title,
				meta: `${event.dayNumber} ${event.monthShort} ${event.year} · ${event.format} · ${event.regency}`,
				targetRoute: '/acara'
			});
		}
	}

	for (const sector of apbdSectors) {
		const haystack =
			`${sector.code} ${sector.title} ${sector.summary} ${sector.documentRef} apbd anggaran budget`.toLowerCase();
		if (haystack.includes(query)) {
			results.push({
				id: sector.id,
				type: 'APBD',
				title: `APBD 2026: ${sector.title}`,
				meta: `${formatBillionRupiah(sector.realizedBillion)} / ${formatBillionRupiah(sector.allocatedBillion)} · ${sector.documentRef}`,
				targetRoute: '/transparansi'
			});
		}
	}

	for (const reg of regulations) {
		const haystack =
			`${reg.number} ${reg.type} ${reg.title} ${reg.topic} ${reg.summary} jdih hukum peraturan`.toLowerCase();
		if (haystack.includes(query)) {
			results.push({
				id: reg.id,
				type: 'Regulasi',
				title: `${reg.number} — ${reg.title}`,
				meta: `JDIH · ${reg.status} · ${reg.unit}`,
				targetRoute: '/transparansi'
			});
		}
	}

	for (const tender of tenders) {
		const haystack =
			`${tender.code} ${tender.packageName} ${tender.agency} ${tender.winner} lpse tender pengadaan rup`.toLowerCase();
		if (haystack.includes(query)) {
			results.push({
				id: tender.id,
				type: 'Pengadaan',
				title: tender.packageName,
				meta: `LPSE ${tender.code} · ${tender.hpsBillion} · ${tender.status}`,
				targetRoute: '/transparansi'
			});
		}
	}

	for (const dataset of datasets) {
		const haystack =
			`${dataset.code} ${dataset.title} ${dataset.domain} ${dataset.summary} csv open data satu data`.toLowerCase();
		if (haystack.includes(query)) {
			results.push({
				id: dataset.id,
				type: 'Data',
				title: dataset.title,
				meta: `Satu Data · ${dataset.format} · ${dataset.updatedAt}`,
				targetRoute: '/transparansi'
			});
		}
	}

	for (const doc of documents) {
		const haystack =
			`${doc.code} ${doc.title} ${doc.classification} ${doc.unit} ${doc.summary} ppid`.toLowerCase();
		if (haystack.includes(query)) {
			results.push({
				id: doc.id,
				type: 'PPID',
				title: doc.title,
				meta: `${doc.code} · ${doc.classification}`,
				targetRoute: '/ppid'
			});
		}
	}

	for (const agency of agencies) {
		const haystack =
			`${agency.name} ${agency.headName} ${agency.cluster} ${agency.mandate} profil opd`.toLowerCase();
		if (haystack.includes(query)) {
			results.push({
				id: agency.id,
				type: 'Profil',
				title: agency.name,
				meta: `${agency.cluster} · ${agency.phone}`,
				targetRoute: '/profil'
			});
		}
	}

	for (const video of videos) {
		const haystack =
			`${video.title} ${video.topic} ${video.location} ${video.summary} video kegiatan`.toLowerCase();
		if (haystack.includes(query)) {
			results.push({
				id: video.id,
				type: 'Media',
				title: video.title,
				meta: `Video · ${video.durationLabel} · ${video.date}`,
				targetRoute: '/media'
			});
		}
	}

	for (const photo of photos) {
		const haystack =
			`${photo.title} ${photo.topic} ${photo.location} ${photo.caption} foto kegiatan`.toLowerCase();
		if (haystack.includes(query)) {
			results.push({
				id: photo.id,
				type: 'Media',
				title: photo.title,
				meta: `Foto · ${photo.frameCount} Frame · ${photo.date}`,
				targetRoute: '/media'
			});
		}
	}

	for (const product of umkm) {
		const haystack =
			`${product.name} ${product.producer} ${product.region} ${product.category}`.toLowerCase();
		if (haystack.includes(query)) {
			results.push({
				id: product.id,
				type: 'UMKM',
				title: product.name,
				meta: `${product.producer} · ${product.region}`,
				targetRoute: '/transparansi'
			});
		}
	}

	for (const item of news) {
		const haystack = `${item.title} ${item.category} ${item.excerpt}`.toLowerCase();
		if (haystack.includes(query)) {
			results.push({
				id: item.id,
				type: 'Berita',
				title: item.title,
				meta: `${item.category} · ${item.date}`,
				targetRoute: '/berita'
			});
		}
	}

	return results.slice(0, 10);
}

export function computeBudgetUtilization(realized: number, allocated: number): number {
	if (allocated <= 0 || realized < 0) {
		return 0;
	}
	const pct = (realized / allocated) * 100;
	return Math.min(100, Math.round(pct * 10) / 10);
}

export function formatBillionRupiah(amountBillion: number): string {
	if (amountBillion >= 1000) {
		const trillion = amountBillion / 1000;
		return `Rp ${trillion.toFixed(2).replace('.', ',')} T`;
	}
	return `Rp ${Math.round(amountBillion)} M`;
}

export function resolveNoWrongDoorUnit(categoryId?: string): NoWrongDoorCategory {
	return (
		NO_WRONG_DOOR_CATEGORIES.find((cat) => cat.id === categoryId) ?? NO_WRONG_DOOR_CATEGORIES[0]!
	);
}

export function validatePpidRequestForm(values: PpidRequestFormValues): PpidRequestFormErrors {
	const errors: PpidRequestFormErrors = {};
	const isComplaint = values.requestType === 'Pengaduan Layanan Publik (SP4N)';
	const allowAnonymous = isComplaint && Boolean(values.isAnonymous);

	if (!allowAnonymous) {
		if (values.fullName.trim().length < 3) {
			errors.fullName = 'Masukkan nama lengkap pemohon minimal 3 karakter.';
		}

		if (!EMAIL_REGEX.test(values.email.trim())) {
			errors.email = 'Masukkan alamat email aktif yang valid untuk bukti registrasi.';
		}

		if (!PHONE_REGEX.test(values.phone.trim())) {
			errors.phone = 'Masukkan nomor telepon / WhatsApp aktif (9–18 digit).';
		}
	} else {
		if (values.email.trim().length > 0 && !EMAIL_REGEX.test(values.email.trim())) {
			errors.email = 'Format email tidak valid (atau kosongkan jika ingin anonim penuh).';
		}
		if (values.phone.trim().length > 0 && !PHONE_REGEX.test(values.phone.trim())) {
			errors.phone = 'Format telepon tidak valid (atau kosongkan jika ingin anonim penuh).';
		}
	}

	if (isComplaint && (!values.location || values.location.trim().length < 3)) {
		errors.location =
			'Masukkan lokasi kejadian (Kabupaten/Kota & Kecamatan) agar laporan cepat diteruskan.';
	}

	if (values.details.trim().length < 20) {
		errors.details = 'Tuliskan uraian permohonan atau laporan minimal 20 karakter.';
	}

	return errors;
}

export function generateTicketCode(existingCount: number): string {
	const sequence = 850 + existingCount;
	return `REG-2026-${String(sequence).padStart(4, '0')}`;
}

export function lookupTicket(
	tickets: readonly ServiceTicket[],
	rawCode: string
): ServiceTicket | null {
	const normalized = rawCode.trim().toUpperCase();
	if (!normalized) {
		return null;
	}
	return tickets.find((ticket) => ticket.code.toUpperCase() === normalized) ?? null;
}

function escapeCsvCell(value: string): string {
	if (/[",\n\r]/.test(value)) {
		return `"${value.replace(/"/g, '""')}"`;
	}
	return value;
}

export function generateCsvContent(headers: readonly string[], rows: readonly string[][]): string {
	const headerLine = headers.map(escapeCsvCell).join(',');
	const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
	return [headerLine, ...bodyLines].join('\n');
}
