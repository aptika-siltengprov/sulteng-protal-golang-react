import { RiArrowRightUpLine } from '@remixicon/react';
import { useState } from 'react';
import { PortalPageHero, type PortalNavigateFn } from '@/components/portal';
import { AgendaDetailModal, PORTAL_EVENTS, type AgendaItem } from '@/features/events';
import { NewsAgendaSection } from './news-agenda-section';
import { NewsPolicyConsultationSection } from './news-policy-consultation-section';

interface PortalNewsPageProps {
	onNavigate: PortalNavigateFn;
	onOpenArticle: (articleId: string) => void;
	onOpenEvent: (eventId: string) => void;
}

export function PortalNewsPage({ onNavigate, onOpenArticle, onOpenEvent }: PortalNewsPageProps) {
	const [selectedAgenda, setSelectedAgenda] = useState<AgendaItem | null>(null);

	const goToRequestForm = (requestType?: string) => {
		setSelectedAgenda(null);
		onNavigate({
			to: '/ppid',
			hash: 'permohonan',
			search: requestType ? { type: requestType } : undefined
		});
	};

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
							onClick={() => onNavigate('/acara')}
							className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<span>Kalender &amp; Acara Daerah</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => onNavigate('/media')}
							className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<span>Video &amp; Foto Kegiatan</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				}
			/>
			<NewsAgendaSection
				onSelectArticle={(article) => onOpenArticle(article.id)}
				onSelectAgenda={(agenda) => {
					const matchingEvent = PORTAL_EVENTS.find((ev) => ev.id === agenda.id);
					if (matchingEvent) {
						onOpenEvent(matchingEvent.id);
					} else {
						setSelectedAgenda(agenda);
					}
				}}
				onNavigateEvents={() => onNavigate('/acara')}
			/>
			<NewsPolicyConsultationSection />
			<AgendaDetailModal
				agenda={selectedAgenda}
				onClose={() => setSelectedAgenda(null)}
				onRegisterInterest={() => goToRequestForm('Permohonan Informasi PPID')}
			/>
		</>
	);
}
