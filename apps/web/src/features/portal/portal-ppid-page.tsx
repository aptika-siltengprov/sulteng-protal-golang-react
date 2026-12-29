import { RiArrowRightUpLine } from '@remixicon/react';
import { usePortal } from './portal-context';
import { PortalPageHero } from './portal-page-hero';
import { PpidDocumentsSection } from './ppid/ppid-documents-section';
import { PpidRequestSection } from './ppid/ppid-request-section';

interface PortalPpidPageProps {
	defaultRequestType?: string;
}

export function PortalPpidPage({ defaultRequestType }: PortalPpidPageProps) {
	const { tickets, createTicket, openModal, goToRequestForm } = usePortal();
	const requestType = defaultRequestType || 'Permohonan Informasi PPID';

	return (
		<>
			<PortalPageHero
				indexLabel="Halaman 06 · PPID & Pengaduan SP4N"
				breadcrumbLabel="PPID & Pengaduan"
				eyebrow="SP4N-LAPOR! No Wrong Door · PerKI No. 1/2021 · UU PDP"
				mutedHeadline="Pengaduan tanpa salah pintu dan keterbukaan informasi."
				primaryHeadline="Laporkan masalah secara anonim, ajukan PPID, dan pantau tiket Anda."
				description="Pengaduan disalurkan otomatis ke unit berwenang dengan batas 60 hari kerja atau eskalasi Ombudsman RI. Permohonan informasi PPID dijawab maksimal 10 hari kerja tanpa biaya."
				aside={
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={() => goToRequestForm('Pengaduan Layanan Publik (SP4N)')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] hover:bg-[#FF623D]"
						>
							<span>Buat Pengaduan SP4N</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => goToRequestForm('Keberatan Informasi Publik')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap text-[#F4F4F0] hover:border-white/40"
						>
							<span>Ajukan Keberatan PPID</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5 text-[#8E8E95]" aria-hidden="true" />
						</button>
					</div>
				}
			/>
			<PpidRequestSection
				requestType={requestType}
				tickets={tickets}
				onCreateTicket={createTicket}
			/>
			<PpidDocumentsSection
				onSelectDocument={(document) => openModal({ kind: 'document', data: document })}
			/>
		</>
	);
}
