import type { PortalRoute } from '@/components/portal';
import type { NewsArticle } from '@/features/articles';
import type { PublicPortalEvent } from '@/features/events';
import type { ActivityPhoto, ActivityVideo } from '@/features/media';
import type { PpidDocument } from '@/features/ppid';
import type { OpdAgency } from '@/features/profile';
import type { PublicServiceItem } from '@/features/services';
import {
	formatBillionRupiah,
	type ApbdSector,
	type JdihRegulation,
	type LpseTender,
	type OpenDataset,
	type UmkmProduct
} from '@/features/transparency';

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

export type PortalTextScale = 'normal' | 'large';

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
	events: readonly PublicPortalEvent[] = []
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
