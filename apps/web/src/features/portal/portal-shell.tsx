import type { ReactNode } from 'react';
import type { PortalRoute } from './model.types';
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
	onNavigate: (route: PortalRoute) => void;
	children: ReactNode;
}

function PortalShellInner({ children }: { children: ReactNode }) {
	const {
		activeRoute,
		textScale,
		setTextScale,
		navigate,
		goToRequestForm,
		selectedService,
		openService,
		selectedRegulation,
		openRegulation,
		selectedArticle,
		openArticle,
		selectedAgenda,
		openAgenda,
		selectedUmkm,
		openUmkm,
		selectedDocument,
		selectedSectorDoc,
		closeDocumentModal
	} = usePortal();

	return (
		<div
			className="portal-theme min-h-screen bg-[#0B0B0C] text-[#F4F4F0]"
			data-text-scale={textScale}
		>
			<PortalHeader
				activeRoute={activeRoute}
				onNavigate={navigate}
				onOpenRequestPage={() => goToRequestForm('Pengaduan Layanan Publik (SP4N)')}
			/>

			<PortalTrustAlertBar
				showEmergencyBanner={activeRoute === '/'}
				textScale={textScale}
				onChangeTextScale={setTextScale}
				onOpenComplaint={() => goToRequestForm('Pengaduan Layanan Publik (SP4N)')}
			/>

			<main id="portal-main-content">{children}</main>

			<PortalFooter onNavigate={navigate} />

			<ServiceDetailModal
				service={selectedService}
				onClose={() => openService(null)}
				onProceedToForm={(type) => goToRequestForm(type)}
			/>

			<RegulationDetailModal
				regulation={selectedRegulation}
				onClose={() => openRegulation(null)}
				onOpenPpidRequest={() => goToRequestForm('Permohonan Informasi PPID')}
			/>

			<ArticleReaderModal article={selectedArticle} onClose={() => openArticle(null)} />

			<AgendaDetailModal
				agenda={selectedAgenda}
				onClose={() => openAgenda(null)}
				onRegisterInterest={() => goToRequestForm('Konsultasi Perizinan & UMKM')}
			/>

			<UmkmDetailModal
				product={selectedUmkm}
				onClose={() => openUmkm(null)}
				onRequestConnection={() => goToRequestForm('Konsultasi Perizinan & UMKM')}
			/>

			<DocumentPreviewModal
				document={selectedDocument}
				sectorDoc={selectedSectorDoc}
				onClose={closeDocumentModal}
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
