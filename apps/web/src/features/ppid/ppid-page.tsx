import { RiArrowRightUpLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { PortalPageHero, type PortalNavigateFn } from '@/components/portal';
import type { PpidDocument } from './model';
import { PPID_DOCUMENTS } from './model.mock';
import { PpidDocumentPreviewModal } from './ppid-document-preview-modal';
import { PpidDocumentsSection } from './ppid-documents-section';
import { PpidRequestSection } from './ppid-request-section';
import { createServiceTicket, useServiceTickets } from './store';

interface PortalPpidPageProps {
	defaultRequestType?: string;
	initialDocId?: string | null;
	onNavigate: PortalNavigateFn;
	onSelectDocId?: (docId: string | null) => void;
}

export function PortalPpidPage({
	defaultRequestType,
	initialDocId = null,
	onNavigate,
	onSelectDocId
}: PortalPpidPageProps) {
	const tickets = useServiceTickets();
	const requestType = defaultRequestType || 'Permohonan Informasi PPID';
	const [localDocId, setLocalDocId] = useState<string | null>(null);

	const activeDocId = onSelectDocId ? initialDocId : localDocId;
	const activeDocument: PpidDocument | null = useMemo(() => {
		if (!activeDocId) return null;
		return PPID_DOCUMENTS.find((item) => item.id === activeDocId) ?? null;
	}, [activeDocId]);

	const openDocument = (doc: PpidDocument) => {
		if (onSelectDocId) {
			onSelectDocId(doc.id);
		} else {
			setLocalDocId(doc.id);
		}
	};

	const closeDocument = () => {
		if (onSelectDocId) {
			onSelectDocId(null);
		} else {
			setLocalDocId(null);
		}
	};

	const goToRequestForm = (nextType?: string) => {
		closeDocument();
		onNavigate({
			to: '/ppid',
			hash: 'permohonan',
			search: nextType ? { type: nextType } : undefined
		});
	};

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
							className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap"
						>
							<span>Buat Pengaduan SP4N</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => goToRequestForm('Keberatan Informasi Publik')}
							className="text-portal-fg inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap hover:border-white/40"
						>
							<span>Ajukan Keberatan PPID</span>
							<RiArrowRightUpLine className="text-portal-muted h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				}
			/>
			<PpidRequestSection
				requestType={requestType}
				tickets={tickets}
				onCreateTicket={createServiceTicket}
			/>
			<PpidDocumentsSection onSelectDocument={openDocument} />
			<PpidDocumentPreviewModal
				document={activeDocument}
				onClose={closeDocument}
				onRequestOfficialCopy={() => goToRequestForm('Permohonan Informasi PPID')}
			/>
		</>
	);
}
