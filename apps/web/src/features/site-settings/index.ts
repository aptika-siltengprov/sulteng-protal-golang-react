export { SiteSettingsPage, type SiteSettingsPageProps } from './admin/site-settings-page';
export { HotlineIconView, SocialIconView } from './icons';
export {
	DEFAULT_HOTLINE_ICON,
	DEFAULT_SITE_SETTINGS,
	HOTLINE_ICONS,
	HOTLINE_ICON_LABELS,
	MAX_HOTLINES,
	MAX_SOCIAL_LINKS,
	MAX_TOP_BAR_HOTLINES,
	SOCIAL_ICONS,
	SOCIAL_ICON_LABELS,
	SOCIAL_PLATFORMS,
	SOCIAL_PLATFORM_LABELS,
	buildTelHref,
	buildWhatsappUrl,
	formatWhatsappDisplay,
	getDefaultSocialIcon,
	getFooterHotlines,
	getTopBarHotlines,
	normalizeWhatsappInput,
	toSiteSettingsDraft,
	validateSiteSettingsDraft,
	type EmergencyHotline,
	type HotlineIcon,
	type SiteSettings,
	type SiteSettingsActor,
	type SiteSettingsDraft,
	type SocialIcon,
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
