import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import {
	generateTicketCode,
	resolveNoWrongDoorUnit,
	type PortalSearchResult,
	type PpidRequestFormValues
} from './model';
import {
	generateEventRegistrationCode,
	type EventRegistrationFormValues,
	type EventRegistrationRecord
} from './model.events';
import { PORTAL_EVENTS, type PortalEvent } from './model.events-data';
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
import type { PageBlockType } from './model.page-blocks-data';
import {
	addBlockToPage,
	computePageSignature,
	cycleBlockTopicContent,
	densityToBlockCount,
	loadSavedDynamicPage,
	moveBlockInPage,
	randomizeDynamicPage,
	removeBlockFromPage,
	saveDynamicPageToStorage,
	toggleSplitFeatureDirection,
	type DynamicPageDensity,
	type DynamicPageDocument
} from './model.page-blocks';
import type {
	ActivityPhoto,
	ActivityVideo,
	PortalActiveModal,
	PortalNavigateFn,
	PortalRoute,
	ServiceTicket
} from './model.types';

export type PortalTextScale = 'normal' | 'large';

export interface PortalContextValue {
	activeRoute: PortalRoute;
	tickets: ServiceTicket[];
	eventRegistrations: EventRegistrationRecord[];
	textScale: PortalTextScale;
	setTextScale: (scale: PortalTextScale) => void;
	activeModal: PortalActiveModal | null;
	openModal: (modal: PortalActiveModal) => void;
	closeModal: () => void;
	navigate: PortalNavigateFn;
	goToRequestForm: (requestType?: string) => void;
	handleSelectSearchResult: (result: PortalSearchResult) => void;
	createTicket: (values: PpidRequestFormValues) => ServiceTicket;
	registerEvent: (
		event: PortalEvent,
		values: EventRegistrationFormValues
	) => EventRegistrationRecord;
	openMediaVideo: (video: ActivityVideo) => void;
	openMediaPhoto: (photo: ActivityPhoto) => void;
	openArticle: (articleId: string) => void;
	openEvent: (eventId: string) => void;
	dynamicPage: DynamicPageDocument;
	dynamicDensity: DynamicPageDensity;
	dynamicTopicMode: string;
	setDynamicDensity: (density: DynamicPageDensity) => void;
	setDynamicTopicMode: (mode: string) => void;
	randomizeDynamicPage: (overrideTopicMode?: string, overrideDensity?: DynamicPageDensity) => void;
	addDynamicBlock: (type: PageBlockType) => void;
	removeDynamicBlock: (blockId: string) => void;
	moveDynamicBlock: (blockId: string, direction: 'up' | 'down') => void;
	cycleDynamicBlockContent: (blockId: string) => void;
	flipSplitDynamicBlock: (blockId: string) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

interface PortalProviderProps {
	activeRoute: PortalRoute;
	onNavigate: PortalNavigateFn;
	onOpenArticle: (articleId: string) => void;
	onOpenEvent: (eventId: string) => void;
	children: ReactNode;
}

export function PortalProvider({
	activeRoute,
	onNavigate,
	onOpenArticle,
	onOpenEvent,
	children
}: PortalProviderProps) {
	const [tickets, setTickets] = useState<ServiceTicket[]>(SEED_TICKETS);
	const [eventRegistrations, setEventRegistrations] = useState<EventRegistrationRecord[]>([]);
	const [textScale, setTextScale] = useState<PortalTextScale>('normal');
	const [activeModal, setActiveModal] = useState<PortalActiveModal | null>(null);
	const [dynamicPage, setDynamicPage] = useState<DynamicPageDocument>(loadSavedDynamicPage);
	const [dynamicDensity, setDynamicDensity] = useState<DynamicPageDensity>('standard');
	const [dynamicTopicMode, setDynamicTopicMode] = useState<string>('random');

	const updateDynamicPage = useCallback((next: DynamicPageDocument) => {
		setDynamicPage(next);
		saveDynamicPageToStorage(next);
	}, []);

	const handleRandomizeDynamicPage = useCallback(
		(overrideTopicMode?: string, overrideDensity?: DynamicPageDensity) => {
			const mode = overrideTopicMode ?? dynamicTopicMode;
			const nextDensity = overrideDensity ?? dynamicDensity;
			const nextDoc = randomizeDynamicPage({
				blockCount: densityToBlockCount(nextDensity),
				topicId: mode,
				avoidSignature: computePageSignature(dynamicPage.blocks, dynamicPage.topicId)
			});
			updateDynamicPage(nextDoc);
		},
		[dynamicDensity, dynamicPage.blocks, dynamicPage.topicId, dynamicTopicMode, updateDynamicPage]
	);

	const addDynamicBlock = useCallback(
		(type: PageBlockType) => {
			const topicHint =
				dynamicPage.topicId !== 'mixed' && dynamicPage.topicId !== 'custom'
					? dynamicPage.topicId
					: undefined;
			updateDynamicPage({
				...dynamicPage,
				blocks: addBlockToPage(dynamicPage.blocks, type, topicHint)
			});
		},
		[dynamicPage, updateDynamicPage]
	);

	const removeDynamicBlock = useCallback(
		(blockId: string) => {
			updateDynamicPage({
				...dynamicPage,
				blocks: removeBlockFromPage(dynamicPage.blocks, blockId)
			});
		},
		[dynamicPage, updateDynamicPage]
	);

	const moveDynamicBlock = useCallback(
		(blockId: string, direction: 'up' | 'down') => {
			updateDynamicPage({
				...dynamicPage,
				blocks: moveBlockInPage(dynamicPage.blocks, blockId, direction)
			});
		},
		[dynamicPage, updateDynamicPage]
	);

	const cycleDynamicBlockContent = useCallback(
		(blockId: string) => {
			updateDynamicPage({
				...dynamicPage,
				isMixedTopic: true,
				blocks: cycleBlockTopicContent(dynamicPage.blocks, blockId)
			});
		},
		[dynamicPage, updateDynamicPage]
	);

	const flipSplitDynamicBlock = useCallback(
		(blockId: string) => {
			updateDynamicPage({
				...dynamicPage,
				blocks: toggleSplitFeatureDirection(dynamicPage.blocks, blockId)
			});
		},
		[dynamicPage, updateDynamicPage]
	);

	const openModal = useCallback((modal: PortalActiveModal) => {
		setActiveModal(modal);
	}, []);

	const closeModal = useCallback(() => {
		setActiveModal(null);
	}, []);

	const goToRequestForm = useCallback(
		(requestType?: string) => {
			setActiveModal(null);
			onNavigate({
				to: '/ppid',
				hash: 'permohonan',
				search: requestType ? { type: requestType } : undefined
			});
		},
		[onNavigate]
	);

	const handleSelectSearchResult = useCallback(
		(result: PortalSearchResult) => {
			if (result.type === 'Layanan') {
				const match = PUBLIC_SERVICES.find((item) => item.id === result.id);
				if (match) setActiveModal({ kind: 'service', data: match });
				return;
			}
			if (result.type === 'Acara') {
				const match = PORTAL_EVENTS.find((item) => item.id === result.id);
				if (match) {
					onOpenEvent(match.id);
				} else {
					onNavigate('/acara');
				}
				return;
			}
			if (result.type === 'Regulasi') {
				const match = JDIH_REGULATIONS.find((item) => item.id === result.id);
				if (match) setActiveModal({ kind: 'regulation', data: match });
				return;
			}
			if (result.type === 'APBD') {
				const match = APBD_SECTORS.find((item) => item.id === result.id);
				if (match) setActiveModal({ kind: 'sectorDoc', data: match });
				return;
			}
			if (result.type === 'Pengadaan' || result.type === 'Data') {
				onNavigate({
					to: '/transparansi',
					hash: result.type === 'Pengadaan' ? 'lpse' : 'satu-data'
				});
				return;
			}
			if (result.type === 'Berita') {
				const match = NEWS_ARTICLES.find((item) => item.id === result.id);
				if (match) {
					onOpenArticle(match.id);
				} else {
					onNavigate('/berita');
				}
				return;
			}
			if (result.type === 'PPID') {
				const match = PPID_DOCUMENTS.find((item) => item.id === result.id);
				if (match) setActiveModal({ kind: 'document', data: match });
				return;
			}
			if (result.type === 'UMKM') {
				const match = UMKM_PRODUCTS.find((item) => item.id === result.id);
				if (match) setActiveModal({ kind: 'umkm', data: match });
				return;
			}
			if (result.type === 'Media') {
				const videoMatch = ACTIVITY_VIDEOS.find((item) => item.id === result.id);
				if (videoMatch) {
					onNavigate({ to: '/media', search: { video: videoMatch.id } });
					return;
				}
				const photoMatch = ACTIVITY_PHOTOS.find((item) => item.id === result.id);
				if (photoMatch) {
					onNavigate({ to: '/media', search: { photo: photoMatch.id } });
					return;
				}
			}
			if (result.type === 'Profil') {
				onNavigate('/profil');
			}
		},
		[onNavigate, onOpenArticle, onOpenEvent]
	);

	const registerEvent = useCallback(
		(event: PortalEvent, values: EventRegistrationFormValues): EventRegistrationRecord => {
			const code = generateEventRegistrationCode(event.code, eventRegistrations.length);
			const record: EventRegistrationRecord = {
				code,
				eventId: event.id,
				eventTitle: event.title,
				fullName: values.fullName.trim(),
				email: values.email.trim(),
				phone: values.phone.trim(),
				regency: values.regency.trim(),
				organization: values.organization.trim() || 'Peserta Umum',
				attendanceMode: values.attendanceMode,
				submittedAt: '28 Des 2026 · Baru saja'
			};
			setEventRegistrations((prev) => [record, ...prev]);
			return record;
		},
		[eventRegistrations.length]
	);

	const createTicket = useCallback(
		(values: PpidRequestFormValues): ServiceTicket => {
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
		},
		[tickets.length]
	);

	const openMediaVideo = useCallback(
		(video: ActivityVideo) => {
			onNavigate({ to: '/media', search: { video: video.id } });
		},
		[onNavigate]
	);

	const openMediaPhoto = useCallback(
		(photo: ActivityPhoto) => {
			onNavigate({ to: '/media', search: { photo: photo.id } });
		},
		[onNavigate]
	);

	const value = useMemo<PortalContextValue>(
		() => ({
			activeRoute,
			tickets,
			eventRegistrations,
			textScale,
			setTextScale,
			activeModal,
			openModal,
			closeModal,
			navigate: onNavigate,
			goToRequestForm,
			handleSelectSearchResult,
			createTicket,
			registerEvent,
			openMediaVideo,
			openMediaPhoto,
			openArticle: onOpenArticle,
			openEvent: onOpenEvent,
			dynamicPage,
			dynamicDensity,
			dynamicTopicMode,
			setDynamicDensity,
			setDynamicTopicMode,
			randomizeDynamicPage: handleRandomizeDynamicPage,
			addDynamicBlock,
			removeDynamicBlock,
			moveDynamicBlock,
			cycleDynamicBlockContent,
			flipSplitDynamicBlock
		}),
		[
			activeRoute,
			tickets,
			eventRegistrations,
			textScale,
			activeModal,
			openModal,
			closeModal,
			onNavigate,
			goToRequestForm,
			handleSelectSearchResult,
			createTicket,
			registerEvent,
			openMediaVideo,
			openMediaPhoto,
			onOpenArticle,
			onOpenEvent,
			dynamicPage,
			dynamicDensity,
			dynamicTopicMode,
			handleRandomizeDynamicPage,
			addDynamicBlock,
			removeDynamicBlock,
			moveDynamicBlock,
			cycleDynamicBlockContent,
			flipSplitDynamicBlock
		]
	);

	return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalContextValue {
	const context = useContext(PortalContext);
	if (!context) {
		throw new Error('usePortal must be used within a PortalProvider');
	}
	return context;
}
