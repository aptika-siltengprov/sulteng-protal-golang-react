import { RiArrowRightUpLine } from '@remixicon/react';
import { PORTAL_EVENTS } from './model.events-data';
import { NewsAgendaSection } from './news/news-agenda-section';
import { NewsPolicyConsultationSection } from './news/news-policy-consultation-section';
import { usePortal } from './portal-context';
import { PortalPageHero } from './portal-page-hero';

export function PortalNewsPage() {
	const { navigate, openArticle, openEvent, openModal } = usePortal();

	return (
		<>
			<PortalPageHero
				indexLabel="Halaman 03 · Berita & Partisipasi"
				breadcrumbLabel="Berita & Partisipasi"
				eyebrow="PPID Pelaksana · Konsultasi Kebijakan & Agenda Daerah"
				mutedHeadline="Siaran pers, jadwal, dan uji publik kebijakan."
				primaryHeadline="Ikuti perkembangan resmi sekaligus beri masukan atas Raperda."
				description="Informasi resmi perangkat daerah, jam loket pelayanan, agenda pelatihan gratis, serta ruang konsultasi publik terbuka sebelum peraturan daerah ditetapkan."
				aside={
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={() => navigate('/acara')}
							className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<span>Kalender &amp; Acara Daerah</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => navigate('/media')}
							className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<span>Video &amp; Foto Kegiatan</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				}
			/>
			<NewsAgendaSection
				onSelectArticle={(article) => openArticle(article.id)}
				onSelectAgenda={(agenda) => {
					const matchingEvent = PORTAL_EVENTS.find((ev) => ev.id === agenda.id);
					if (matchingEvent) {
						openEvent(matchingEvent.id);
					} else {
						openModal({ kind: 'agenda', data: agenda });
					}
				}}
				onNavigateEvents={() => navigate('/acara')}
			/>
			<NewsPolicyConsultationSection />
		</>
	);
}
