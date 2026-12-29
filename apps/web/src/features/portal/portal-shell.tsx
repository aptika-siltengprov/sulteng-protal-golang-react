import type { ReactNode } from 'react';
import type { PortalNavigateFn, PortalRoute } from './model.types';
import { PortalProvider, usePortal } from './portal-context';
import { PortalFooter } from './portal-footer';
import { PortalHeader } from './portal-header';
import {
	AgendaDetailModal,
	ArticleReaderModal,
	DocumentPreviewModal,
	RegulationDetailModal,
	ServiceDetailModal,
	UmkmDetailModal
} from './portal-modals';
import { PortalTrustAlertBar } from './portal-trust-alert-bar';

interface PortalShellProps {
	activeRoute: PortalRoute;
	onNavigate: PortalNavigateFn;
	children: ReactNode;
}

function PortalShellInner({ children }: { children: ReactNode }) {
	const { activeRoute, textScale, setTextScale, goToRequestForm, activeModal, closeModal } =
		usePortal();

	return (
		<div
			className="portal-theme min-h-screen bg-[#0B0B0C] text-[#F4F4F0]"
			data-text-scale={textScale}
		>
			<PortalHeader
				activeRoute={activeRoute}
				onOpenRequestPage={() => goToRequestForm('Pengaduan Layanan Publik (SP4N)')}
			/>

			<PortalTrustAlertBar
				showEmergencyBanner={activeRoute === '/'}
				textScale={textScale}
				onChangeTextScale={setTextScale}
				onOpenComplaint={() => goToRequestForm('Pengaduan Layanan Publik (SP4N)')}
			/>

			<main id="portal-main-content">{children}</main>

			<PortalFooter />

			<ServiceDetailModal
				service={activeModal?.kind === 'service' ? activeModal.data : null}
				onClose={closeModal}
				onProceedToForm={(type) => goToRequestForm(type)}
			/>

			<RegulationDetailModal
				regulation={activeModal?.kind === 'regulation' ? activeModal.data : null}
				onClose={closeModal}
				onOpenPpidRequest={() => goToRequestForm('Permohonan Informasi PPID')}
			/>

			<ArticleReaderModal
				article={activeModal?.kind === 'article' ? activeModal.data : null}
				onClose={closeModal}
			/>

			<AgendaDetailModal
				agenda={activeModal?.kind === 'agenda' ? activeModal.data : null}
				onClose={closeModal}
				onRegisterInterest={() => goToRequestForm('Konsultasi Perizinan & UMKM')}
			/>

			<UmkmDetailModal
				product={activeModal?.kind === 'umkm' ? activeModal.data : null}
				onClose={closeModal}
				onRequestConnection={() => goToRequestForm('Konsultasi Perizinan & UMKM')}
			/>

			<DocumentPreviewModal
				document={activeModal?.kind === 'document' ? activeModal.data : null}
				sectorDoc={activeModal?.kind === 'sectorDoc' ? activeModal.data : null}
				onClose={closeModal}
				onRequestOfficialCopy={() => goToRequestForm('Permohonan Informasi PPID')}
			/>
		</div>
	);
}

export function PortalShell({ activeRoute, onNavigate, children }: PortalShellProps) {
	return (
		<PortalProvider activeRoute={activeRoute} onNavigate={onNavigate}>
			<PortalShellInner>{children}</PortalShellInner>
		</PortalProvider>
	);
}
