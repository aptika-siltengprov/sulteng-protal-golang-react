import { createContext, useContext, useState, type ReactNode } from 'react';
import {
	generateTicketCode,
	resolveNoWrongDoorUnit,
	type PortalSearchResult,
	type PpidRequestFormValues
} from './model';
import { JDIH_REGULATIONS } from './model.civic-data';
import {
	ACTIVITY_PHOTOS,
	ACTIVITY_VIDEOS,
	APBD_SECTORS,
	NEWS_ARTICLES,
	PPID_DOCUMENTS,
	PUBLIC_SERVICES,
	SEED_TICKETS,
	UMKM_PRODUCTS
} from './model.data';
import type {
	ActivityPhoto,
	ActivityVideo,
	AgendaItem,
	ApbdSector,
	JdihRegulation,
	NewsArticle,
	PortalRoute,
	PpidDocument,
	PublicServiceItem,
	ServiceTicket,
	UmkmProduct
} from './model.types';

export type PortalTextScale = 'normal' | 'large';

export interface PortalContextValue {
	activeRoute: PortalRoute;
	tickets: ServiceTicket[];
	defaultRequestType: string;
	textScale: PortalTextScale;
	setTextScale: (scale: PortalTextScale) => void;
	initialMediaVideoId: string | null;
	initialMediaPhotoId: string | null;
	selectedService: PublicServiceItem | null;
	selectedArticle: NewsArticle | null;
	selectedAgenda: AgendaItem | null;
	selectedUmkm: UmkmProduct | null;
	selectedDocument: PpidDocument | null;
	selectedSectorDoc: ApbdSector | null;
	selectedRegulation: JdihRegulation | null;
	openService: (service: PublicServiceItem | null) => void;
	openArticle: (article: NewsArticle | null) => void;
	openAgenda: (agenda: AgendaItem | null) => void;
	openUmkm: (product: UmkmProduct | null) => void;
	openDocument: (doc: PpidDocument | null) => void;
	openSectorDoc: (sector: ApbdSector | null) => void;
	openRegulation: (regulation: JdihRegulation | null) => void;
	closeDocumentModal: () => void;
	navigate: (route: PortalRoute) => void;
	goToRequestForm: (requestType?: string) => void;
	handleSelectSearchResult: (result: PortalSearchResult) => void;
	createTicket: (values: PpidRequestFormValues) => ServiceTicket;
	openMediaVideo: (video: ActivityVideo) => void;
	openMediaPhoto: (photo: ActivityPhoto) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

interface PortalProviderProps {
	activeRoute: PortalRoute;
	onNavigate: (route: PortalRoute) => void;
	children: ReactNode;
}

export function PortalProvider({ activeRoute, onNavigate, children }: PortalProviderProps) {
	const [tickets, setTickets] = useState<ServiceTicket[]>(SEED_TICKETS);
	const [defaultRequestType, setDefaultRequestType] = useState('Permohonan Informasi PPID');
	const [textScale, setTextScale] = useState<PortalTextScale>('normal');
	const [selectedService, setSelectedService] = useState<PublicServiceItem | null>(null);
	const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
	const [selectedAgenda, setSelectedAgenda] = useState<AgendaItem | null>(null);
	const [selectedUmkm, setSelectedUmkm] = useState<UmkmProduct | null>(null);
	const [selectedDocument, setSelectedDocument] = useState<PpidDocument | null>(null);
	const [selectedSectorDoc, setSelectedSectorDoc] = useState<ApbdSector | null>(null);
	const [selectedRegulation, setSelectedRegulation] = useState<JdihRegulation | null>(null);
	const [initialMediaVideoId, setInitialMediaVideoId] = useState<string | null>(null);
	const [initialMediaPhotoId, setInitialMediaPhotoId] = useState<string | null>(null);

	const navigate = (route: PortalRoute) => {
		if (route !== '/media') {
			setInitialMediaVideoId(null);
			setInitialMediaPhotoId(null);
		}
		onNavigate(route);
	};

	const closeAllModals = () => {
		setSelectedService(null);
		setSelectedArticle(null);
		setSelectedAgenda(null);
		setSelectedUmkm(null);
		setSelectedDocument(null);
		setSelectedSectorDoc(null);
		setSelectedRegulation(null);
	};

	const scrollToElement = (id: string) => {
		const target = document.getElementById(id);
		if (target && typeof target.scrollIntoView === 'function') {
			target.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}
	};

	const goToRequestForm = (requestType?: string) => {
		if (requestType) {
			setDefaultRequestType(requestType);
		}
		closeAllModals();

		if (activeRoute !== '/ppid') {
			navigate('/ppid');
			window.setTimeout(() => scrollToElement('permohonan'), 60);
		} else {
			scrollToElement('permohonan');
		}
	};

	const handleSelectSearchResult = (result: PortalSearchResult) => {
		if (result.type === 'Layanan') {
			const match = PUBLIC_SERVICES.find((item) => item.id === result.id);
			if (match) setSelectedService(match);
			return;
		}
		if (result.type === 'Regulasi') {
			const match = JDIH_REGULATIONS.find((item) => item.id === result.id);
			if (match) setSelectedRegulation(match);
			return;
		}
		if (result.type === 'APBD') {
			const match = APBD_SECTORS.find((item) => item.id === result.id);
			if (match) setSelectedSectorDoc(match);
			return;
		}
		if (result.type === 'Pengadaan' || result.type === 'Data') {
			navigate('/transparansi');
			window.setTimeout(() => {
				scrollToElement(result.type === 'Pengadaan' ? 'lpse' : 'satu-data');
			}, 80);
			return;
		}
		if (result.type === 'Berita') {
			const match = NEWS_ARTICLES.find((item) => item.id === result.id);
			if (match) setSelectedArticle(match);
			return;
		}
		if (result.type === 'PPID') {
			const match = PPID_DOCUMENTS.find((item) => item.id === result.id);
			if (match) setSelectedDocument(match);
			return;
		}
		if (result.type === 'UMKM') {
			const match = UMKM_PRODUCTS.find((item) => item.id === result.id);
			if (match) setSelectedUmkm(match);
			return;
		}
		if (result.type === 'Media') {
			const videoMatch = ACTIVITY_VIDEOS.find((item) => item.id === result.id);
			if (videoMatch) {
				setInitialMediaPhotoId(null);
				setInitialMediaVideoId(videoMatch.id);
				navigate('/media');
				return;
			}
			const photoMatch = ACTIVITY_PHOTOS.find((item) => item.id === result.id);
			if (photoMatch) {
				setInitialMediaVideoId(null);
				setInitialMediaPhotoId(photoMatch.id);
				navigate('/media');
				return;
			}
		}
		if (result.type === 'Profil') {
			navigate('/profil');
		}
	};

	const createTicket = (values: PpidRequestFormValues): ServiceTicket => {
		const newCode = generateTicketCode(tickets.length);
		const isComplaint = values.requestType === 'Pengaduan Layanan Publik (SP4N)';
		const isObjection = values.requestType === 'Keberatan Informasi Publik';
		const routed = isComplaint ? resolveNoWrongDoorUnit(values.issueCategoryId) : null;

		const newTicket: ServiceTicket = {
			code: newCode,
			applicantName:
				isComplaint && values.isAnonymous
					? 'Pelapor Anonim (Terlindungi)'
					: values.fullName.trim() || 'Warga Sulawesi Tengah',
			requestType: values.requestType,
			submittedAt: '25 Des 2026 · Baru saja',
			status: isComplaint
				? 'Diterima · Disposisi No Wrong Door (Hari ke-0 dari 60)'
				: isObjection
					? 'Diterima · Menunggu Tinjauan Atasan PPID (Maks. 30 Hari)'
					: 'Diterima · Menunggu Verifikasi PPID (Hari ke-0 dari 10)',
			unit: routed ? routed.routedUnit : 'PPID Utama & Layanan Terpadu Provinsi Sulawesi Tengah',
			note: values.details.trim(),
			isAnonymous: isComplaint ? Boolean(values.isAnonymous) : false,
			isConfidential: isComplaint ? Boolean(values.isConfidential) : false,
			location: isComplaint ? values.location?.trim() : undefined,
			officerName: routed ? routed.officerName : 'Pejabat PPID Utama Provinsi Sulawesi Tengah',
			slaDeadline: routed
				? routed.slaLabel
				: isObjection
					? 'Keputusan Tertulis Maks. 30 Hari Kerja'
					: 'Tanggapan Maks. 10 Hari Kerja (UU No. 14/2008)'
		};
		setTickets((prev) => [newTicket, ...prev]);
		return newTicket;
	};

	const openMediaVideo = (video: ActivityVideo) => {
		setInitialMediaPhotoId(null);
		setInitialMediaVideoId(video.id);
		navigate('/media');
	};

	const openMediaPhoto = (photo: ActivityPhoto) => {
		setInitialMediaVideoId(null);
		setInitialMediaPhotoId(photo.id);
		navigate('/media');
	};

	return (
		<PortalContext.Provider
			value={{
				activeRoute,
				tickets,
				defaultRequestType,
				textScale,
				setTextScale,
				initialMediaVideoId,
				initialMediaPhotoId,
				selectedService,
				selectedArticle,
				selectedAgenda,
				selectedUmkm,
				selectedDocument,
				selectedSectorDoc,
				selectedRegulation,
				openService: setSelectedService,
				openArticle: setSelectedArticle,
				openAgenda: setSelectedAgenda,
				openUmkm: setSelectedUmkm,
				openDocument: setSelectedDocument,
				openSectorDoc: setSelectedSectorDoc,
				openRegulation: setSelectedRegulation,
				closeDocumentModal: () => {
					setSelectedDocument(null);
					setSelectedSectorDoc(null);
				},
				navigate,
				goToRequestForm,
				handleSelectSearchResult,
				createTicket,
				openMediaVideo,
				openMediaPhoto
			}}
		>
			{children}
		</PortalContext.Provider>
	);
}

export function usePortal(): PortalContextValue {
	const context = useContext(PortalContext);
	if (!context) {
		throw new Error('usePortal must be used within a PortalProvider');
	}
	return context;
}
