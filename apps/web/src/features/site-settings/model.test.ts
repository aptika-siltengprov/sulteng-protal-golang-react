import { describe, expect, it } from 'vitest';
import {
	buildTelHref,
	buildWhatsappUrl,
	DEFAULT_SITE_SETTINGS,
	moveItem,
	normalizeWhatsappInput,
	toSiteSettingsDraft,
	validateSiteSettingsDraft
} from './model';

describe('site-settings model', () => {
	it('normalizes Indonesian WhatsApp numbers and builds wa.me URL', () => {
		expect(normalizeWhatsappInput('0811-4500-112')).toBe('628114500112');
		expect(normalizeWhatsappInput('+62 811 4500 112')).toBe('628114500112');
		expect(normalizeWhatsappInput('   ')).toBeNull();
		expect(buildWhatsappUrl('628114500112')).toBe('https://wa.me/628114500112');
	});

	it('builds safe tel hrefs', () => {
		expect(buildTelHref('(0451) 421111')).toBe('tel:0451421111');
		expect(buildTelHref('+62 451 421-111')).toBe('tel:+62451421111');
	});

	it('accepts the default draft and allows zero top-bar hotlines', () => {
		const draft = toSiteSettingsDraft(DEFAULT_SITE_SETTINGS);
		expect(validateSiteSettingsDraft(draft)).toEqual({});

		draft.hotlines = draft.hotlines.map((h) => ({ ...h, showInTopBar: false }));
		expect(validateSiteSettingsDraft(draft)).toEqual({});
	});

	it('rejects invalid email, non-https URLs, empty hotlines, and >3 top-bar hotlines', () => {
		const draft = toSiteSettingsDraft(DEFAULT_SITE_SETTINGS);
		draft.officialEmail = 'not-an-email';
		draft.officeMapsUrl = 'http://maps.example.com';
		draft.helpdeskWhatsapp = '1234';
		draft.hotlines = [
			{
				id: 'h1',
				label: '1',
				shortLabel: '1',
				number: '112',
				note: '',
				showInTopBar: true,
				showInFooter: true,
				sortOrder: 0
			},
			{
				id: 'h2',
				label: '2',
				shortLabel: '2',
				number: '119',
				note: '',
				showInTopBar: true,
				showInFooter: true,
				sortOrder: 1
			},
			{
				id: 'h3',
				label: '3',
				shortLabel: '3',
				number: '115',
				note: '',
				showInTopBar: true,
				showInFooter: true,
				sortOrder: 2
			},
			{
				id: 'h4',
				label: '4',
				shortLabel: '4',
				number: '110',
				note: '',
				showInTopBar: true,
				showInFooter: true,
				sortOrder: 3
			}
		];

		const errors = validateSiteSettingsDraft(draft);
		expect(errors.officialEmail).toBeTruthy();
		expect(errors.officeMapsUrl).toBeTruthy();
		expect(errors.helpdeskWhatsapp).toBeTruthy();
		expect(errors.hotlines).toBeTruthy();
	});

	it('defaults missing icons when converting to draft', () => {
		const draft = toSiteSettingsDraft({
			...DEFAULT_SITE_SETTINGS,
			hotlines: [
				{
					id: 'h-no-icon',
					label: 'Support',
					shortLabel: 'Support',
					number: '112',
					note: '',
					showInTopBar: true,
					showInFooter: true,
					sortOrder: 0
				}
			],
			socialLinks: [
				{
					id: 's-no-icon',
					platform: 'youtube',
					label: 'YouTube',
					url: 'https://youtube.com/@example',
					sortOrder: 0
				}
			]
		});
		expect(draft.hotlines[0]?.icon).toBe('phone');
		expect(draft.socialLinks[0]?.icon).toBe('youtube');
	});

	it('reorders items and re-indexes sortOrder', () => {
		const reordered = moveItem(DEFAULT_SITE_SETTINGS.hotlines, 2, 0);
		expect(reordered.map((h) => h.id)).toEqual(['basarnas-115', 'darurat-112', 'medis-119']);
		expect(reordered.map((h) => h.sortOrder)).toEqual([0, 1, 2]);
	});
});
