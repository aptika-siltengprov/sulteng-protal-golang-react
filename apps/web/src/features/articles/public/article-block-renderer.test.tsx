import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PortalEvent } from '@/features/events';
import type { ArticleBlock } from '../model.blocks';
import { ArticleBlockRenderer } from './article-block-renderer';

function makeEmbeddedEvent(overrides: Partial<PortalEvent> = {}): PortalEvent {
	return {
		id: 'evt-uuid-1',
		title: 'Forum Digitalisasi Koperasi Sulawesi Tengah',
		slug: 'forum-digitalisasi-koperasi-sulteng',
		summary: 'Pertemuan teknis integrasi data koperasi desa dan UMKM.',
		description: '<p>Rincian acara resmi.</p>',
		startsAt: '2027-03-15T01:00:00Z',
		endsAt: '2027-03-15T05:00:00Z',
		isAllDay: false,
		timezone: 'Asia/Makassar',
		attendanceMode: 'hybrid',
		venueName: 'Gedung Pogombo',
		venueAddress: 'Jl. Sam Ratulangi No. 101, Palu',
		onlineUrl: 'https://zoom.us/j/987654321',
		organizer: 'Dinas Koperasi & UMKM Sulteng',
		coverImageUrl: '/images/gov_event.jpg',
		contactInfo: '0812-0000-1111',
		registrationUrl: 'https://daftar.sultengprov.go.id/forum',
		featured: true,
		feeLabel: 'Gratis',
		regency: 'Kota Palu',
		imageAlt: 'Suasana forum digitalisasi koperasi',
		capacity: 120,
		registeredCount: 45,
		rundown: [],
		speakers: [],
		requirements: [],
		benefits: [],
		relatedArticleId: null,
		relatedArticle: null,
		categoryId: 'cat-1',
		category: {
			id: 'cat-1',
			name: 'Pelatihan',
			slug: 'pelatihan',
			status: 'active'
		},
		tags: [],
		status: 'published',
		publishedAt: '2026-12-20T00:00:00Z',
		cancelledAt: null,
		cancellationReason: null,
		archivedAt: null,
		createdAt: '2026-12-20T00:00:00Z',
		updatedAt: '2026-12-20T00:00:00Z',
		...overrides
	};
}

const ALL_TWELVE_BLOCKS: ArticleBlock[] = [
	{
		id: 'b-text',
		type: 'text',
		indexLabel: '01',
		heading: 'Pengantar Kebijakan',
		lead: true,
		dropCap: true,
		content: '<p>Paragraf pembuka laporan resmi.</p>'
	},
	{
		id: 'b-quote',
		type: 'quote',
		quote: 'Transparansi adalah fondasi pelayanan publik.',
		speaker: 'Ahmad Hidayat',
		role: 'Kepala Dinas',
		institution: 'Diskominfo Sulteng'
	},
	{
		id: 'b-callout',
		type: 'callout',
		tone: 'info',
		eyebrow: 'Catatan Penting',
		title: 'Jadwal Verifikasi Berkas',
		body: 'Verifikasi dilakukan pada hari kerja.',
		items: ['Tahap administrasi', 'Tahap lapangan']
	},
	{
		id: 'b-list',
		type: 'list',
		title: 'Daftar Dokumen Wajib',
		ordered: true,
		items: [{ label: 'KTP', text: 'Salinan kartu identitas aktif.' }]
	},
	{
		id: 'b-image',
		type: 'image',
		image: {
			id: 'img-single',
			src: '/images/single.jpg',
			alt: 'Foto tunggal kegiatan',
			orientation: 'landscape',
			caption: 'Keterangan foto tunggal.'
		}
	},
	{
		id: 'b-grid',
		type: 'image-grid',
		title: 'Galeri Dokumentasi',
		layout: 'grid-2',
		items: [
			{ id: 'img-g1', src: '/images/g1.jpg', alt: 'Galeri satu', orientation: 'landscape' },
			{ id: 'img-g2', src: '/images/g2.jpg', alt: 'Galeri dua', orientation: 'landscape' }
		]
	},
	{
		id: 'b-carousel',
		type: 'image-carousel',
		title: 'Karusel Foto',
		slides: [
			{ id: 'img-c1', src: '/images/c1.jpg', alt: 'Slide pertama', orientation: 'landscape' },
			{ id: 'img-c2', src: '/images/c2.jpg', alt: 'Slide kedua', orientation: 'portrait' }
		]
	},
	{
		id: 'b-file',
		type: 'file',
		title: 'Lampiran Dokumen Resmi',
		files: [
			{
				id: 'f-1',
				code: 'SK-01/2026',
				title: 'Pedoman Digitalisasi Koperasi',
				format: 'PDF',
				sizeLabel: '2,4 MB',
				updatedAt: '20 Des 2026',
				unit: 'Dinas Koperasi',
				summary: 'Dokumen pedoman teknis pelaksanaan.',
				downloadFilename: 'pedoman-digitalisasi-2026.pdf',
				downloadUrl: 'https://cdn.sultengprov.go.id/docs/pedoman-digitalisasi-2026.pdf'
			}
		]
	},
	{
		id: 'b-table',
		type: 'table',
		title: 'Rekapitulasi Anggaran',
		columns: [
			{ key: 'wilayah', label: 'Wilayah' },
			{ key: 'jumlah', label: 'Jumlah', numeric: true, align: 'right' }
		],
		rows: [{ wilayah: 'Kota Palu', jumlah: '120' }],
		footerRow: { wilayah: 'Total', jumlah: '120' }
	},
	{
		id: 'b-video',
		type: 'video',
		title: 'Liputan Video Resmi',
		caption: 'Dokumentasi singkat kegiatan.',
		sourceType: 'youtube',
		url: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
		orientation: 'landscape',
		durationLabel: '03:20',
		poster: '/images/video-poster.jpg',
		posterAlt: 'Poster video liputan'
	},
	{
		id: 'b-event',
		type: 'event',
		title: 'Agenda Terkait',
		layout: 'featured',
		eventIds: ['evt-uuid-1']
	},
	{
		id: 'b-divider',
		type: 'divider',
		label: 'Penutup'
	}
];

describe('ArticleBlockRenderer', () => {
	afterEach(() => {
		cleanup();
	});

	it('renders all 12 article block types, real file downloadUrl links, and hydrated embeddedEvents linking by slug', async () => {
		const user = userEvent.setup();
		const onOpenLightbox = vi.fn();
		const onOpenEvent = vi.fn();
		const embeddedEvent = makeEmbeddedEvent();

		render(
			<ArticleBlockRenderer
				blocks={ALL_TWELVE_BLOCKS}
				embeddedEvents={[embeddedEvent]}
				onOpenLightbox={onOpenLightbox}
				onOpenEvent={onOpenEvent}
			/>
		);

		expect(screen.getByRole('heading', { name: 'Pengantar Kebijakan' })).toBeInTheDocument();
		expect(screen.getByText(/Transparansi adalah fondasi pelayanan publik/i)).toBeInTheDocument();
		expect(screen.getByText('Jadwal Verifikasi Berkas')).toBeInTheDocument();
		expect(screen.getByText('Daftar Dokumen Wajib')).toBeInTheDocument();
		expect(screen.getByAltText('Foto tunggal kegiatan')).toBeInTheDocument();
		expect(screen.getByAltText('Galeri satu')).toBeInTheDocument();
		expect(screen.getByText('Karusel Foto')).toBeInTheDocument();
		expect(screen.getByText('Rekapitulasi Anggaran')).toBeInTheDocument();
		expect(screen.getByText('Liputan Video Resmi')).toBeInTheDocument();
		expect(screen.getByRole('separator')).toHaveTextContent('Penutup');

		const downloadLink = screen.getByRole('link', {
			name: /Unduh berkas Pedoman Digitalisasi Koperasi/i
		});
		expect(downloadLink).toHaveAttribute(
			'href',
			'https://cdn.sultengprov.go.id/docs/pedoman-digitalisasi-2026.pdf'
		);
		expect(downloadLink).toHaveAttribute('download', 'pedoman-digitalisasi-2026.pdf');

		const eventSection = screen.getByRole('region', { name: 'Agenda Terkait' });
		expect(
			within(eventSection).getByText('Forum Digitalisasi Koperasi Sulawesi Tengah')
		).toBeInTheDocument();
		expect(within(eventSection).getByText(/Sisa 75 dari 120 kursi/i)).toBeInTheDocument();

		await user.click(within(eventSection).getByRole('button', { name: /Buka Halaman Acara/i }));
		expect(onOpenEvent).toHaveBeenCalledWith('forum-digitalisasi-koperasi-sulteng');
	});

	it('renders nothing for an event block when no matching hydrated embeddedEvent exists', () => {
		render(
			<ArticleBlockRenderer
				blocks={[
					{
						id: 'b-event-missing',
						type: 'event',
						title: 'Agenda Kosong',
						eventIds: ['agenda-digital-marketing']
					}
				]}
				embeddedEvents={[]}
				onOpenLightbox={vi.fn()}
				onOpenEvent={vi.fn()}
			/>
		);

		expect(screen.queryByRole('region', { name: 'Agenda Kosong' })).not.toBeInTheDocument();
	});
});
