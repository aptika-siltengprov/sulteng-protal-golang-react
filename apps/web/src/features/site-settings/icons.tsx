import {
	RiAlarmWarningLine,
	RiBroadcastLine,
	RiChat3Line,
	RiCustomerService2Line,
	RiFacebookLine,
	RiFireLine,
	RiFirstAidKitLine,
	RiGlobalLine,
	RiHospitalLine,
	RiInformationLine,
	RiInstagramLine,
	RiLifebuoyLine,
	RiLinkedinLine,
	RiLinksLine,
	RiMailLine,
	RiPhoneLine,
	RiShareLine,
	RiShieldCheckLine,
	RiTelegramLine,
	RiTiktokLine,
	RiTwitterXLine,
	RiWhatsappLine,
	RiYoutubeLine
} from '@remixicon/react';
import {
	DEFAULT_HOTLINE_ICON,
	getDefaultSocialIcon,
	type HotlineIcon,
	type SocialIcon,
	type SocialPlatform
} from './model';

interface IconViewProps {
	className?: string;
}

export function HotlineIconView({
	icon = DEFAULT_HOTLINE_ICON,
	className
}: IconViewProps & { icon?: HotlineIcon }) {
	switch (icon) {
		case 'alarm-warning':
			return <RiAlarmWarningLine className={className} aria-hidden="true" />;
		case 'hospital':
			return <RiHospitalLine className={className} aria-hidden="true" />;
		case 'first-aid-kit':
			return <RiFirstAidKitLine className={className} aria-hidden="true" />;
		case 'shield-check':
			return <RiShieldCheckLine className={className} aria-hidden="true" />;
		case 'fire':
			return <RiFireLine className={className} aria-hidden="true" />;
		case 'lifebuoy':
			return <RiLifebuoyLine className={className} aria-hidden="true" />;
		case 'customer-service':
			return <RiCustomerService2Line className={className} aria-hidden="true" />;
		case 'whatsapp':
			return <RiWhatsappLine className={className} aria-hidden="true" />;
		case 'information':
			return <RiInformationLine className={className} aria-hidden="true" />;
		case 'phone':
			return <RiPhoneLine className={className} aria-hidden="true" />;
	}
}

export function SocialIconView({
	icon,
	platform,
	className
}: IconViewProps & { icon?: SocialIcon; platform?: SocialPlatform }) {
	const resolved: SocialIcon = icon ?? (platform ? getDefaultSocialIcon(platform) : 'website');
	switch (resolved) {
		case 'instagram':
			return <RiInstagramLine className={className} aria-hidden="true" />;
		case 'youtube':
			return <RiYoutubeLine className={className} aria-hidden="true" />;
		case 'facebook':
			return <RiFacebookLine className={className} aria-hidden="true" />;
		case 'x':
			return <RiTwitterXLine className={className} aria-hidden="true" />;
		case 'tiktok':
			return <RiTiktokLine className={className} aria-hidden="true" />;
		case 'whatsapp':
			return <RiWhatsappLine className={className} aria-hidden="true" />;
		case 'telegram':
			return <RiTelegramLine className={className} aria-hidden="true" />;
		case 'linkedin':
			return <RiLinkedinLine className={className} aria-hidden="true" />;
		case 'share':
			return <RiShareLine className={className} aria-hidden="true" />;
		case 'mail':
			return <RiMailLine className={className} aria-hidden="true" />;
		case 'phone':
			return <RiPhoneLine className={className} aria-hidden="true" />;
		case 'broadcast':
			return <RiBroadcastLine className={className} aria-hidden="true" />;
		case 'chat':
			return <RiChat3Line className={className} aria-hidden="true" />;
		case 'links':
			return <RiLinksLine className={className} aria-hidden="true" />;
		case 'website':
			return <RiGlobalLine className={className} aria-hidden="true" />;
	}
}
