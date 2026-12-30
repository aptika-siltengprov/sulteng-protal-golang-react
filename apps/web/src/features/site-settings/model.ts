import { z } from 'zod';

export const MAX_HOTLINES = 10;
export const MAX_TOP_BAR_HOTLINES = 3;
export const MAX_SOCIAL_LINKS = 10;

export const SOCIAL_PLATFORMS = [
	'instagram',
	'youtube',
	'facebook',
	'x',
	'tiktok',
	'whatsapp',
	'telegram',
	'linkedin',
	'website'
] as const;

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
	instagram: 'Instagram',
	youtube: 'YouTube',
	facebook: 'Facebook',
	x: 'X (Twitter)',
	tiktok: 'TikTok',
	whatsapp: 'WhatsApp',
	telegram: 'Telegram',
	linkedin: 'LinkedIn',
	website: 'Website'
};

export const HOTLINE_ICONS = [
	'phone',
	'alarm-warning',
	'hospital',
	'first-aid-kit',
	'shield-check',
	'fire',
	'lifebuoy',
	'customer-service',
	'whatsapp',
	'information'
] as const;

export type HotlineIcon = (typeof HOTLINE_ICONS)[number];

export const DEFAULT_HOTLINE_ICON: HotlineIcon = 'phone';

export const HOTLINE_ICON_LABELS: Record<HotlineIcon, string> = {
	phone: 'Phone',
	'alarm-warning': 'Emergency Alert',
	hospital: 'Hospital',
	'first-aid-kit': 'First Aid',
	'shield-check': 'Security',
	fire: 'Fire',
	lifebuoy: 'Rescue',
	'customer-service': 'Helpdesk',
	whatsapp: 'WhatsApp',
	information: 'Information'
};

export const SOCIAL_ICONS = [
	'instagram',
	'youtube',
	'facebook',
	'x',
	'tiktok',
	'whatsapp',
	'telegram',
	'linkedin',
	'website',
	'share',
	'mail',
	'phone',
	'broadcast',
	'chat',
	'links'
] as const;

export type SocialIcon = (typeof SOCIAL_ICONS)[number];

export const SOCIAL_ICON_LABELS: Record<SocialIcon, string> = {
	instagram: 'Instagram',
	youtube: 'YouTube',
	facebook: 'Facebook',
	x: 'X (Twitter)',
	tiktok: 'TikTok',
	whatsapp: 'WhatsApp',
	telegram: 'Telegram',
	linkedin: 'LinkedIn',
	website: 'Globe / Website',
	share: 'Share',
	mail: 'Email',
	phone: 'Phone',
	broadcast: 'Broadcast',
	chat: 'Chat',
	links: 'Link'
};

export function getDefaultSocialIcon(platform: SocialPlatform): SocialIcon {
	return platform;
}

export interface EmergencyHotline {
	id: string;
	label: string;
	shortLabel: string;
	number: string;
	note: string;
	icon?: HotlineIcon;
	showInTopBar: boolean;
	showInFooter: boolean;
	sortOrder: number;
}

export interface SocialLink {
	id: string;
	platform: SocialPlatform;
	icon?: SocialIcon;
	label: string;
	url: string;
	sortOrder: number;
}

export interface SiteSettingsActor {
	id: string;
	displayName: string;
}

export interface SiteSettings {
	portalName: string;
	portalDomain: string;
	agencyName: string;
	portalDescription: string;
	copyrightText: string;
	officeName: string;
	officeAddress: string;
	officePhone: string;
	officialEmail: string;
	serviceHoursLabel: string | null;
	helpdeskWhatsapp: string | null;
	officeMapsUrl: string | null;
	trustNote: string;
	standardsNote: string;
	hotlines: EmergencyHotline[];
	socialLinks: SocialLink[];
	updatedAt: string;
	updatedBy: SiteSettingsActor | null;
}

export interface SiteSettingsDraft {
	portalName: string;
	portalDomain: string;
	agencyName: string;
	portalDescription: string;
	copyrightText: string;
	officeName: string;
	officeAddress: string;
	officePhone: string;
	officialEmail: string;
	serviceHoursLabel: string;
	helpdeskWhatsapp: string;
	officeMapsUrl: string;
	trustNote: string;
	standardsNote: string;
	hotlines: EmergencyHotline[];
	socialLinks: SocialLink[];
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
	portalName: 'Pemprov Sulteng',
	portalDomain: 'sultengprov.go.id',
	agencyName: 'Dinas Komunikasi, Informatika, Persandian & Statistik Provinsi Sulawesi Tengah',
	portalDescription:
		'Portal Resmi Pemerintah Provinsi Sulawesi Tengah — Mengintegrasikan profil kelembagaan 13 kab/kota & 49 OPD, pelayanan publik SPBE, liputan foto & video kegiatan daerah, transparansi APBD, serta layanan PPID & LaporSulteng.',
	copyrightText:
		'© 2026 Dinas Komunikasi, Informatika, Persandian & Statistik Provinsi Sulawesi Tengah',
	officeName: 'Kantor Gubernur Sulawesi Tengah',
	officeAddress: 'Jl. Dr. Sam Ratulangi No. 101, Palu',
	officePhone: '(0451) 421111',
	officialEmail: 'ppid@sultengprov.go.id',
	serviceHoursLabel: 'Senin–Jumat, 08:00–16:00 WITA',
	helpdeskWhatsapp: null,
	officeMapsUrl: null,
	trustNote: 'Tanpa Wajib Login · Dilindungi UU PDP No. 27/2022',
	standardsNote: 'WCAG 2.2 AA · UU PDP No. 27/2022 · UU KIP No. 14/2008',
	hotlines: [
		{
			id: 'darurat-112',
			label: 'Darurat Terpadu',
			shortLabel: 'Darurat',
			number: '112',
			note: 'Gratis 24 Jam · Bencana, Damkar, Evakuasi',
			icon: 'alarm-warning',
			showInTopBar: true,
			showInFooter: true,
			sortOrder: 0
		},
		{
			id: 'medis-119',
			label: 'Medis & Ambulans',
			shortLabel: 'Medis',
			number: '119',
			note: 'PSC 119 · Ambulans & IGD Rujukan',
			icon: 'hospital',
			showInTopBar: true,
			showInFooter: true,
			sortOrder: 1
		},
		{
			id: 'basarnas-115',
			label: 'Basarnas & BPBD',
			shortLabel: 'Basarnas',
			number: '115',
			note: 'Evakuasi Banjir & Longsor 24 Jam',
			icon: 'lifebuoy',
			showInTopBar: false,
			showInFooter: false,
			sortOrder: 2
		}
	],
	socialLinks: [],
	updatedAt: '2026-12-30T00:00:00.000Z',
	updatedBy: null
};

const PHONE_REGEX = /^[0-9+\-\s()]+$/;

function hasDigit(value: string): boolean {
	return /\d/.test(value);
}

function isValidHttpsUrl(value: string): boolean {
	try {
		const parsed = new URL(value);
		return parsed.protocol === 'https:' && parsed.hostname.trim().length > 0;
	} catch {
		return false;
	}
}

export function normalizeWhatsappInput(raw: string): string | null {
	const trimmed = raw.trim();
	if (!trimmed) {
		return null;
	}
	let digits = trimmed.replace(/\D/g, '');
	if (digits.startsWith('0')) {
		digits = `62${digits.slice(1)}`;
	}
	return digits;
}

export function buildTelHref(phone: string): string {
	return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export function buildWhatsappUrl(normalizedDigits: string): string {
	return `https://wa.me/${normalizedDigits.replace(/\D/g, '')}`;
}

export function formatWhatsappDisplay(digits: string): string {
	const clean = digits.replace(/\D/g, '');
	if (!clean) return digits;
	return `+${clean}`;
}

export function toSiteSettingsDraft(settings: SiteSettings): SiteSettingsDraft {
	return {
		portalName: settings.portalName,
		portalDomain: settings.portalDomain,
		agencyName: settings.agencyName,
		portalDescription: settings.portalDescription,
		copyrightText: settings.copyrightText,
		officeName: settings.officeName,
		officeAddress: settings.officeAddress,
		officePhone: settings.officePhone,
		officialEmail: settings.officialEmail,
		serviceHoursLabel: settings.serviceHoursLabel ?? '',
		helpdeskWhatsapp: settings.helpdeskWhatsapp ?? '',
		officeMapsUrl: settings.officeMapsUrl ?? '',
		trustNote: settings.trustNote,
		standardsNote: settings.standardsNote,
		hotlines: settings.hotlines.map((h, index) => ({
			...h,
			icon: h.icon ?? DEFAULT_HOTLINE_ICON,
			sortOrder: index
		})),
		socialLinks: settings.socialLinks.map((s, index) => ({
			...s,
			icon: s.icon ?? getDefaultSocialIcon(s.platform),
			sortOrder: index
		}))
	};
}

export function moveItem<T extends { sortOrder: number }>(
	items: readonly T[],
	fromIndex: number,
	toIndex: number
): T[] {
	if (fromIndex === toIndex || toIndex < 0 || toIndex >= items.length) {
		return items.map((item, idx) => ({ ...item, sortOrder: idx }));
	}
	const copy = [...items];
	const [moved] = copy.splice(fromIndex, 1);
	if (!moved) {
		return items.map((item, idx) => ({ ...item, sortOrder: idx }));
	}
	copy.splice(toIndex, 0, moved);
	return copy.map((item, idx) => ({ ...item, sortOrder: idx }));
}

export function createItemId(prefix: string): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
	}
	return `${prefix}-${Date.now().toString(36)}`;
}

const hotlineSchema = z.object({
	id: z.string().trim().min(1, 'ID is required.').max(64),
	label: z.string().trim().min(1, 'Label is required.').max(100),
	shortLabel: z.string().trim().min(1, 'Short label is required.').max(40),
	number: z
		.string()
		.trim()
		.min(1, 'Phone number is required.')
		.max(40)
		.refine((v) => PHONE_REGEX.test(v) && hasDigit(v), {
			message: 'Use digits, spaces, +, -, (, and ) only.'
		}),
	note: z.string().trim().max(200),
	icon: z.enum(HOTLINE_ICONS).optional(),
	showInTopBar: z.boolean(),
	showInFooter: z.boolean(),
	sortOrder: z.number().int()
});

const socialLinkSchema = z.object({
	id: z.string().trim().min(1, 'ID is required.').max(64),
	platform: z.enum(SOCIAL_PLATFORMS),
	icon: z.enum(SOCIAL_ICONS).optional(),
	label: z.string().trim().min(1, 'Label is required.').max(80),
	url: z
		.string()
		.trim()
		.min(1, 'URL is required.')
		.max(500)
		.refine(isValidHttpsUrl, { message: 'URL must start with https://.' }),
	sortOrder: z.number().int()
});

export const siteSettingsDraftSchema = z
	.object({
		portalName: z.string().trim().min(1, 'Portal name is required.').max(120),
		portalDomain: z.string().trim().min(1, 'Portal domain is required.').max(120),
		agencyName: z.string().trim().min(1, 'Agency name is required.').max(200),
		portalDescription: z.string().trim().min(1, 'Portal description is required.').max(500),
		copyrightText: z.string().trim().min(1, 'Copyright text is required.').max(240),
		officeName: z.string().trim().min(1, 'Office name is required.').max(160),
		officeAddress: z.string().trim().min(1, 'Office address is required.').max(300),
		officePhone: z
			.string()
			.trim()
			.min(1, 'Office phone is required.')
			.max(60)
			.refine((v) => PHONE_REGEX.test(v) && hasDigit(v), {
				message: 'Use digits, spaces, +, -, (, and ) only.'
			}),
		officialEmail: z
			.string()
			.trim()
			.min(1, 'Official email is required.')
			.max(254)
			.email('Enter a valid email address.'),
		serviceHoursLabel: z.string().trim().max(160),
		helpdeskWhatsapp: z
			.string()
			.trim()
			.refine(
				(value) => {
					const normalized = normalizeWhatsappInput(value);
					if (!normalized) return true;
					return normalized.length >= 8 && normalized.length <= 15;
				},
				{ message: 'WhatsApp number must contain 8 to 15 digits (leading 0 converts to 62).' }
			),
		officeMapsUrl: z
			.string()
			.trim()
			.max(500)
			.refine((value) => !value || isValidHttpsUrl(value), {
				message: 'Maps URL must start with https://.'
			}),
		trustNote: z.string().trim().min(1, 'Trust note is required.').max(200),
		standardsNote: z.string().trim().min(1, 'Standards note is required.').max(240),
		hotlines: z
			.array(hotlineSchema)
			.min(1, 'At least 1 emergency hotline is required.')
			.max(MAX_HOTLINES, `At most ${MAX_HOTLINES} emergency hotlines are allowed.`),
		socialLinks: z
			.array(socialLinkSchema)
			.max(MAX_SOCIAL_LINKS, `At most ${MAX_SOCIAL_LINKS} social links are allowed.`)
	})
	.superRefine((data, ctx) => {
		const topBarCount = data.hotlines.filter((h) => h.showInTopBar).length;
		if (topBarCount > MAX_TOP_BAR_HOTLINES) {
			ctx.addIssue({
				code: 'custom',
				path: ['hotlines'],
				message: `At most ${MAX_TOP_BAR_HOTLINES} hotlines can be shown in the top bar.`
			});
		}
	});

export function validateSiteSettingsDraft(draft: SiteSettingsDraft): Record<string, string> {
	const result = siteSettingsDraftSchema.safeParse(draft);
	if (result.success) {
		return {};
	}
	const errors: Record<string, string> = {};
	for (const issue of result.error.issues) {
		const key = issue.path.join('.');
		if (key && !errors[key]) {
			errors[key] = issue.message;
		}
	}
	return errors;
}

export function getTopBarHotlines(settings: SiteSettings): EmergencyHotline[] {
	return settings.hotlines
		.filter((h) => h.showInTopBar)
		.slice()
		.sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getFooterHotlines(settings: SiteSettings): EmergencyHotline[] {
	return settings.hotlines
		.filter((h) => h.showInFooter)
		.slice()
		.sort((a, b) => a.sortOrder - b.sortOrder);
}

export function updateListItem<T>(items: T[], index: number, patch: Partial<T>): T[] {
	return items.map((item, idx) => (idx === index ? { ...item, ...patch } : item));
}

export function removeListItem<T extends { sortOrder: number }>(items: T[], index: number): T[] {
	return items.filter((_, idx) => idx !== index).map((item, idx) => ({ ...item, sortOrder: idx }));
}
