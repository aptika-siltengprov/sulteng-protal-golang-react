export { SiteSettingsPage, type SiteSettingsPageProps } from './admin/site-settings-page';
export {
	DEFAULT_SITE_SETTINGS,
	MAX_HOTLINES,
	MAX_SOCIAL_LINKS,
	MAX_TOP_BAR_HOTLINES,
	SOCIAL_PLATFORMS,
	SOCIAL_PLATFORM_LABELS,
	buildTelHref,
	buildWhatsappUrl,
	formatWhatsappDisplay,
	getFooterHotlines,
	getTopBarHotlines,
	normalizeWhatsappInput,
	toSiteSettingsDraft,
	validateSiteSettingsDraft,
	type EmergencyHotline,
	type SiteSettings,
	type SiteSettingsActor,
	type SiteSettingsDraft,
	type SocialLink,
	type SocialPlatform
} from './model';
export {
	SiteSettingsApiError,
	siteSettingsKeys,
	siteSettingsQueryOptions,
	toUpdateSiteSettingsRequest,
	updateSiteSettingsMutationOptions,
	type UpdateSiteSettingsRequest
} from './queries';
