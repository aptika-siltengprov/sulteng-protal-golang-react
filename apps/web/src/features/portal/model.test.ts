import { describe, expect, it } from 'vitest';
import { generateCsvContent } from '@/lib/csv';
import type { NewsArticle } from '@/features/articles';
import { PORTAL_EVENTS } from '@/features/events';
import {
	ACTIVITY_PHOTOS,
	ACTIVITY_VIDEOS,
	filterMediaCollections,
	formatDurationSeconds
} from '@/features/media';
import {
	filterByClassification,
	generateTicketCode,
	lookupTicket,
	NO_WRONG_DOOR_CATEGORIES,
	PPID_DOCUMENTS,
	resolveNoWrongDoorUnit,
	SEED_TICKETS,
	validatePpidRequestForm
} from '@/features/ppid';
import { filterOpdAgencies, OPD_DIRECTORY } from '@/features/profile';
import { filterServices, PUBLIC_SERVICES } from '@/features/services';
import {
	APBD_SECTORS,
	computeBudgetUtilization,
	filterJdihRegulations,
	formatBillionRupiah,
	JDIH_REGULATIONS,
	LPSE_TENDERS,
	OPEN_DATASETS,
	UMKM_PRODUCTS
} from '@/features/transparency';
import { getPortalPageMeta, resolvePortalRoute, searchPortalItems } from './model';

describe('portal route resolution and metadata', () => {
	it('maps multi-page government portal paths accurately and excludes /studio', () => {
		expect(resolvePortalRoute('/')).toBe('/');
		expect(resolvePortalRoute('/profil/')).toBe('/profil');
		expect(resolvePortalRoute('/MEDIA')).toBe('/media');
		expect(resolvePortalRoute('/layanan')).toBe('/layanan');
		expect(resolvePortalRoute('/berita')).toBe('/berita');
		expect(resolvePortalRoute('/acara')).toBe('/acara');
		expect(resolvePortalRoute('/acara/agenda-digital-marketing')).toBe('/acara');
		expect(resolvePortalRoute('/transparansi')).toBe('/transparansi');
		expect(resolvePortalRoute('/ppid')).toBe('/ppid');
		expect(resolvePortalRoute('/studio')).toBe('/');
		expect(resolvePortalRoute('/unknown-path')).toBe('/');

		expect(getPortalPageMeta('/profil').breadcrumbLabel).toBe('Profil & Kontak');
		expect(getPortalPageMeta('/acara').breadcrumbLabel).toBe('Agenda & Acara');
		expect(getPortalPageMeta('/transparansi').breadcrumbLabel).toBe('Transparansi & Data');
	});
});

describe('filterServices', () => {
	it('supports citizen persona, life-event stage, and plain-language query filters', () => {
		const all = filterServices(PUBLIC_SERVICES, 'Semua Warga', 'Semua Kebutuhan');
		expect(all).toHaveLength(PUBLIC_SERVICES.length);

		for (const service of PUBLIC_SERVICES) {
			expect(service.requirements.length, `${service.id} requirements`).toBeGreaterThanOrEqual(3);
			expect(service.procedures.length, `${service.id} procedures`).toBeGreaterThanOrEqual(3);
			expect(service.sla.length, `${service.id} sla`).toBeGreaterThan(0);
			expect(service.fee.length, `${service.id} fee`).toBeGreaterThan(0);
			expect(service.serviceProduct.length, `${service.id} serviceProduct`).toBeGreaterThan(0);
			expect(service.complaintChannel.length, `${service.id} complaintChannel`).toBeGreaterThan(0);
		}

		const businessServices = filterServices(PUBLIC_SERVICES, 'Pelaku Usaha', 'Memulai Usaha');
		expect(businessServices).toHaveLength(2);
		expect(businessServices.some((s) => s.id === 'oss-nib-umkm')).toBe(true);
		expect(businessServices.some((s) => s.id === 'kur-inkubasi-umkm')).toBe(true);

		const vehicleTax = filterServices(PUBLIC_SERVICES, 'Semua Warga', 'Semua Kebutuhan', 'Samsat');
		expect(vehicleTax).toHaveLength(1);
		expect(vehicleTax[0]?.id).toBe('pajak-kendaraan-samsat');

		const byCategory = filterServices(
			PUBLIC_SERVICES,
			'Semua Warga',
			'Semua Kebutuhan',
			'',
			'Kesehatan & Sosial'
		);
		expect(byCategory).toHaveLength(1);
		expect(byCategory[0]?.id).toBe('jaminan-kesehatan-dtks');

		const combinedCategoryMismatch = filterServices(
			PUBLIC_SERVICES,
			'Pelaku Usaha',
			'Semua Kebutuhan',
			'',
			'Kesehatan & Sosial'
		);
		expect(combinedCategoryMismatch).toHaveLength(0);
	});
});

const SAMPLE_ARTICLES: NewsArticle[] = [
	{
		id: 'rakor-koperasi-desa-2026',
		title: 'Rapat Koordinasi Penguatan Koperasi Kelurahan',
		category: 'Berita',
		date: '25 Sep 2026',
		readTime: '3 menit baca',
		author: 'PPID Pelaksana',
		excerpt: 'Integrasi data koperasi desa dengan sistem verifikasi KUR elektronik.',
		body: []
	}
];

describe('searchPortalItems', () => {
	it('prioritizes services, APBD budgets, JDIH regulations, LPSE tenders, and open datasets beyond news', () => {
		const taxResults = searchPortalItems(
			'Pajak Kendaraan',
			PUBLIC_SERVICES,
			SAMPLE_ARTICLES,
			PPID_DOCUMENTS,
			UMKM_PRODUCTS,
			ACTIVITY_VIDEOS,
			ACTIVITY_PHOTOS,
			OPD_DIRECTORY,
			JDIH_REGULATIONS,
			LPSE_TENDERS,
			OPEN_DATASETS,
			APBD_SECTORS
		);
		expect(taxResults.length).toBeGreaterThanOrEqual(2);
		expect(taxResults[0]?.type).toBe('Layanan');
		expect(taxResults[0]?.id).toBe('pajak-kendaraan-samsat');
		expect(
			taxResults.some((item) => item.type === 'Regulasi' && item.id === 'jdih-perda-pajak-2024')
		).toBe(true);

		const budgetResults = searchPortalItems(
			'APBD',
			PUBLIC_SERVICES,
			SAMPLE_ARTICLES,
			PPID_DOCUMENTS,
			UMKM_PRODUCTS,
			ACTIVITY_VIDEOS,
			ACTIVITY_PHOTOS,
			OPD_DIRECTORY,
			JDIH_REGULATIONS,
			LPSE_TENDERS,
			OPEN_DATASETS,
			APBD_SECTORS
		);
		expect(
			budgetResults.some((item) => item.type === 'APBD' && item.targetRoute === '/transparansi')
		).toBe(true);
		expect(
			budgetResults.some((item) => item.type === 'Data' && item.targetRoute === '/transparansi')
		).toBe(true);
		expect(budgetResults.some((item) => item.type === 'PPID' && item.targetRoute === '/ppid')).toBe(
			true
		);

		const lpseResults = searchPortalItems(
			'RUP-2026',
			PUBLIC_SERVICES,
			SAMPLE_ARTICLES,
			PPID_DOCUMENTS,
			UMKM_PRODUCTS,
			ACTIVITY_VIDEOS,
			ACTIVITY_PHOTOS,
			OPD_DIRECTORY,
			JDIH_REGULATIONS,
			LPSE_TENDERS,
			OPEN_DATASETS,
			APBD_SECTORS
		);
		expect(
			lpseResults.some((item) => item.type === 'Pengadaan' && item.targetRoute === '/transparansi')
		).toBe(true);

		const eventResults = searchPortalItems(
			'Workshop',
			PUBLIC_SERVICES,
			SAMPLE_ARTICLES,
			PPID_DOCUMENTS,
			UMKM_PRODUCTS,
			ACTIVITY_VIDEOS,
			ACTIVITY_PHOTOS,
			OPD_DIRECTORY,
			JDIH_REGULATIONS,
			LPSE_TENDERS,
			OPEN_DATASETS,
			APBD_SECTORS,
			PORTAL_EVENTS
		);
		expect(
			eventResults.some((item) => item.type === 'Acara' && item.id === 'agenda-digital-marketing')
		).toBe(true);
	});
});

describe('collection filters', () => {
	it('filters JDIH regulations by type and search query', () => {
		const all = filterJdihRegulations(JDIH_REGULATIONS, 'Semua Regulasi');
		expect(all).toHaveLength(JDIH_REGULATIONS.length);

		const perdaOnly = filterJdihRegulations(JDIH_REGULATIONS, 'Perda');
		expect(perdaOnly).toHaveLength(1);
		expect(perdaOnly[0]?.id).toBe('jdih-perda-pajak-2024');

		const ppdbQuery = filterJdihRegulations(JDIH_REGULATIONS, 'Semua Regulasi', 'PPDB');
		expect(ppdbQuery).toHaveLength(1);
		expect(ppdbQuery[0]?.id).toBe('jdih-pergub-ppdb-2026');
	});

	it('filters media collections and OPD agencies accurately', () => {
		const onlyVideos = filterMediaCollections(
			ACTIVITY_VIDEOS,
			ACTIVITY_PHOTOS,
			'Video Kegiatan',
			'Semua Bidang'
		);
		expect(onlyVideos.videos).toHaveLength(ACTIVITY_VIDEOS.length);
		expect(onlyVideos.photos).toHaveLength(0);

		const searchOpd = filterOpdAgencies(OPD_DIRECTORY, 'Semua Unit', 'Inspektorat');
		expect(searchOpd).toHaveLength(1);
		expect(searchOpd[0]?.id).toBe('inspektorat');
	});
});

describe('PPID and SP4N-LAPOR form validation & routing', () => {
	it('enforces identity on PPID requests and supports anonymous SP4N-LAPOR complaints', () => {
		const invalidPpid = validatePpidRequestForm({
			fullName: 'A',
			email: 'invalid-email',
			phone: '123',
			requestType: 'Permohonan Informasi PPID',
			details: 'Terlalu singkat'
		});
		expect(invalidPpid.fullName).toBeTruthy();
		expect(invalidPpid.email).toBeTruthy();
		expect(invalidPpid.phone).toBeTruthy();
		expect(invalidPpid.details).toBeTruthy();

		const validAnonymousComplaint = validatePpidRequestForm({
			fullName: '',
			email: '',
			phone: '',
			requestType: 'Pengaduan Layanan Publik (SP4N)',
			isAnonymous: true,
			isConfidential: true,
			issueCategoryId: 'jalan-drainase',
			location: 'Kabupaten Donggala, Kec. Banawa',
			details: 'Jalan provinsi di KM 14 berlubang dalam dan drainase tersumbat saat hujan lebat.'
		});
		expect(validAnonymousComplaint).toEqual({});

		const missingLocationComplaint = validatePpidRequestForm({
			fullName: '',
			email: '',
			phone: '',
			requestType: 'Pengaduan Layanan Publik (SP4N)',
			isAnonymous: true,
			location: '',
			details: 'Jalan provinsi rusak berat dan membahayakan pengendara motor malam hari.'
		});
		expect(missingLocationComplaint.location).toBeTruthy();
	});

	it('routes citizen issues to the right provincial unit without bouncing', () => {
		const roadUnit = resolveNoWrongDoorUnit(NO_WRONG_DOOR_CATEGORIES, 'jalan-drainase');
		expect(roadUnit.routedUnit).toMatch(/Pekerjaan Umum/i);

		const pungliUnit = resolveNoWrongDoorUnit(NO_WRONG_DOOR_CATEGORIES, 'pungli-maladmin');
		expect(pungliUnit.routedUnit).toMatch(/Inspektorat/i);
	});
});

describe('CSV export and utility math', () => {
	it('produces valid RFC-4180 CSV with quoted commas', () => {
		const csv = generateCsvContent(
			['Nama', 'Catatan'],
			[['APBD 2026', 'Infrastruktur, Pendidikan, dan Kesehatan']]
		);
		expect(csv).toBe('Nama,Catatan\nAPBD 2026,"Infrastruktur, Pendidikan, dan Kesehatan"');
	});

	it('computes budget utilization, formatting, ticket codes, lookup, and category filter', () => {
		expect(computeBudgetUtilization(1682, 1840)).toBe(91.4);
		expect(formatBillionRupiah(1840)).toBe('Rp 1,84 T');
		expect(formatDurationSeconds(225)).toBe('03:45');
		expect(generateTicketCode(3)).toBe('REG-2026-0853');
		expect(lookupTicket(SEED_TICKETS, '  reg-2026-0841 ')?.applicantName).toBe('Rahmawati Suryani');
		expect(
			filterByClassification(PPID_DOCUMENTS, 'Informasi Berkala', 'Semua Dokumen')
		).toHaveLength(2);
	});
});
