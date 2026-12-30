import { mutationOptions, queryOptions } from '@tanstack/react-query';
import { extractProblemMessage, type ProblemDetailsLike } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import {
	DEFAULT_HOTLINE_ICON,
	getDefaultSocialIcon,
	normalizeWhatsappInput,
	type SiteSettings,
	type SiteSettingsDraft
} from './model';

type ApiSiteSettings = components['schemas']['SiteSettings'];
export type UpdateSiteSettingsRequest = components['schemas']['UpdateSiteSettingsRequest'];

export const siteSettingsKeys = {
	all: ['site-settings'] as const
};

export class SiteSettingsApiError extends Error {
	status: number;
	type?: string;
	title?: string;

	constructor(message: string, status: number, type?: string, title?: string) {
		super(message);
		this.name = 'SiteSettingsApiError';
		this.status = status;
		this.type = type;
		this.title = title;
	}
}

function fromApiSiteSettings(data: ApiSiteSettings): SiteSettings {
	return {
		portalName: data.portalName,
		portalDomain: data.portalDomain,
		agencyName: data.agencyName,
		portalDescription: data.portalDescription,
		copyrightText: data.copyrightText,
		officeName: data.officeName,
		officeAddress: data.officeAddress,
		officePhone: data.officePhone,
		officialEmail: data.officialEmail,
		serviceHoursLabel: data.serviceHoursLabel ?? null,
		helpdeskWhatsapp: data.helpdeskWhatsapp ?? null,
		officeMapsUrl: data.officeMapsUrl ?? null,
		trustNote: data.trustNote,
		standardsNote: data.standardsNote,
		hotlines: data.hotlines,
		socialLinks: data.socialLinks,
		updatedAt: data.updatedAt,
		updatedBy: data.updatedBy ?? null
	};
}

export function toUpdateSiteSettingsRequest(draft: SiteSettingsDraft): UpdateSiteSettingsRequest {
	const trimmedHours = draft.serviceHoursLabel.trim();
	const trimmedMaps = draft.officeMapsUrl.trim();
	const normalizedWa = normalizeWhatsappInput(draft.helpdeskWhatsapp);

	return {
		portalName: draft.portalName.trim(),
		portalDomain: draft.portalDomain.trim(),
		agencyName: draft.agencyName.trim(),
		portalDescription: draft.portalDescription.trim(),
		copyrightText: draft.copyrightText.trim(),
		officeName: draft.officeName.trim(),
		officeAddress: draft.officeAddress.trim(),
		officePhone: draft.officePhone.trim(),
		officialEmail: draft.officialEmail.trim(),
		serviceHoursLabel: trimmedHours ? trimmedHours : null,
		helpdeskWhatsapp: normalizedWa,
		officeMapsUrl: trimmedMaps ? trimmedMaps : null,
		trustNote: draft.trustNote.trim(),
		standardsNote: draft.standardsNote.trim(),
		hotlines: draft.hotlines.map((h, index) => ({
			id: h.id,
			label: h.label.trim(),
			shortLabel: h.shortLabel.trim(),
			number: h.number.trim(),
			note: h.note.trim(),
			icon: h.icon ?? DEFAULT_HOTLINE_ICON,
			showInTopBar: h.showInTopBar,
			showInFooter: h.showInFooter,
			sortOrder: index
		})),
		socialLinks: draft.socialLinks.map((s, index) => ({
			id: s.id,
			platform: s.platform,
			icon: s.icon ?? getDefaultSocialIcon(s.platform),
			label: s.label.trim(),
			url: s.url.trim(),
			sortOrder: index
		}))
	};
}

async function sendRequest<T>(request: () => Promise<T>): Promise<T> {
	try {
		return await request();
	} catch {
		throw new SiteSettingsApiError('Unable to reach the server. Please try again.', 0);
	}
}

function unwrapResponse<T>(
	result: { data?: T; error?: unknown; response: Response },
	fallback: string
): T {
	if (result.error || !result.data) {
		const problem = result.error as (ProblemDetailsLike & { type?: string }) | undefined;
		throw new SiteSettingsApiError(
			extractProblemMessage(problem, fallback),
			result.response.status,
			problem?.type,
			problem?.title
		);
	}
	return result.data;
}

export function siteSettingsQueryOptions(client = defaultApiClient) {
	return queryOptions({
		queryKey: siteSettingsKeys.all,
		queryFn: async (): Promise<SiteSettings> => {
			const result = await sendRequest(() => client.GET('/site-settings'));
			return fromApiSiteSettings(unwrapResponse(result, 'Unable to load site settings.'));
		}
	});
}

export function updateSiteSettingsMutationOptions(client = defaultApiClient) {
	return mutationOptions({
		mutationFn: async (body: UpdateSiteSettingsRequest): Promise<SiteSettings> => {
			const result = await sendRequest(() => client.PUT('/site-settings', { body }));
			return fromApiSiteSettings(unwrapResponse(result, 'Unable to save site settings.'));
		}
	});
}
