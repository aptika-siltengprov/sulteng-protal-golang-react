import { RiCheckLine, RiErrorWarningLine, RiSaveLine } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useState, type FormEvent } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { FormField } from '@/components/common/forms';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { StaffMember } from '@/features/auth';
import { isAdministrator as hasAdministratorRole } from '@/features/staff';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { HotlinesEditor } from './hotlines-editor';
import {
	normalizeWhatsappInput,
	toSiteSettingsDraft,
	validateSiteSettingsDraft,
	type SiteSettings,
	type SiteSettingsDraft
} from './model';
import {
	SiteSettingsApiError,
	siteSettingsKeys,
	siteSettingsQueryOptions,
	toUpdateSiteSettingsRequest,
	updateSiteSettingsMutationOptions
} from './queries';
import { SocialLinksEditor } from './social-links-editor';

export interface SiteSettingsPageProps {
	currentStaff: StaffMember;
	client?: typeof defaultApiClient;
	onSessionExpired?: () => void;
}

const FORM_ID = 'site-settings-form';

export function SiteSettingsPage({
	currentStaff,
	client = defaultApiClient,
	onSessionExpired
}: SiteSettingsPageProps) {
	const isAdministrator = hasAdministratorRole(currentStaff.roles);
	const [saveNotice, setSaveNotice] = useState<string | null>(null);
	const settingsQuery = useQuery({
		...siteSettingsQueryOptions(client),
		enabled: isAdministrator
	});

	if (!isAdministrator) {
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertTitle>Administrator access required</AlertTitle>
				<AlertDescription>
					Only Staff Members with the administrator Role can view and update Site Settings.
				</AlertDescription>
			</Alert>
		);
	}

	if (settingsQuery.isPending) {
		return (
			<div className="grid gap-6">
				<Skeleton className="h-64 w-full" />
				<Skeleton className="h-56 w-full" />
				<Skeleton className="h-48 w-full" />
			</div>
		);
	}

	if (settingsQuery.isError || !settingsQuery.data) {
		const message =
			settingsQuery.error instanceof Error
				? settingsQuery.error.message
				: 'Unable to load site settings.';
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertTitle>Unable to load Site Settings</AlertTitle>
				<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
					<span>{message}</span>
					<Button type="button" variant="secondary" onClick={() => void settingsQuery.refetch()}>
						Retry
					</Button>
				</AlertDescription>
			</Alert>
		);
	}

	return (
		<SiteSettingsForm
			key={settingsQuery.data.updatedAt}
			initialSettings={settingsQuery.data}
			client={client}
			saveNotice={saveNotice}
			onSaveNoticeChange={setSaveNotice}
			onSessionExpired={onSessionExpired}
		/>
	);
}

interface SiteSettingsFormProps {
	initialSettings: SiteSettings;
	client: typeof defaultApiClient;
	saveNotice: string | null;
	onSaveNoticeChange: (notice: string | null) => void;
	onSessionExpired?: () => void;
}

function SiteSettingsForm({
	initialSettings,
	client,
	saveNotice,
	onSaveNoticeChange,
	onSessionExpired
}: SiteSettingsFormProps) {
	const queryClient = useQueryClient();
	const [draft, setDraft] = useState<SiteSettingsDraft>(() => toSiteSettingsDraft(initialSettings));
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	const [serverError, setServerError] = useState<string | null>(null);

	const initialSerialized = JSON.stringify(toSiteSettingsDraft(initialSettings));
	const isDirty = JSON.stringify(draft) !== initialSerialized;

	const updateMutation = useMutation({
		...updateSiteSettingsMutationOptions(client),
		onSuccess: (updated) => {
			queryClient.setQueryData(siteSettingsKeys.all, updated);
			setDraft(toSiteSettingsDraft(updated));
			setFieldErrors({});
			setServerError(null);
			onSaveNoticeChange('Site settings saved.');
		},
		onError: (error) => {
			if (error instanceof SiteSettingsApiError && error.status === 401) {
				onSessionExpired?.();
				return;
			}
			const message = error instanceof Error ? error.message : 'Unable to save site settings.';
			onSaveNoticeChange(null);
			setServerError(message);
		}
	});

	const updateField = <K extends keyof SiteSettingsDraft>(key: K, value: SiteSettingsDraft[K]) => {
		setDraft((prev) => ({ ...prev, [key]: value }));
		onSaveNoticeChange(null);
		if (fieldErrors[key]) {
			setFieldErrors((prev) => {
				const next = { ...prev };
				delete next[key];
				return next;
			});
		}
	};

	const handleReset = () => {
		setDraft(toSiteSettingsDraft(initialSettings));
		setFieldErrors({});
		setServerError(null);
		onSaveNoticeChange(null);
	};

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		const errors = validateSiteSettingsDraft(draft);
		if (Object.keys(errors).length > 0) {
			setFieldErrors(errors);
			onSaveNoticeChange(null);
			setServerError('Please review the highlighted fields before saving.');
			return;
		}
		setFieldErrors({});
		setServerError(null);
		onSaveNoticeChange(null);
		updateMutation.mutate(toUpdateSiteSettingsRequest(draft));
	};

	const previewWhatsapp = normalizeWhatsappInput(draft.helpdeskWhatsapp);
	const updatedLabel = format(new Date(initialSettings.updatedAt), 'PPP p');

	return (
		<>
			<HeaderActions>
				{isDirty ? (
					<Button
						type="button"
						variant="secondary"
						disabled={updateMutation.isPending}
						onClick={handleReset}
					>
						Reset changes
					</Button>
				) : null}
				<Button type="submit" form={FORM_ID} disabled={updateMutation.isPending || !isDirty}>
					<RiSaveLine />
					{updateMutation.isPending ? 'Saving...' : 'Save settings'}
				</Button>
			</HeaderActions>

			<form id={FORM_ID} onSubmit={handleSubmit} className="grid gap-6" noValidate>
				{saveNotice ? (
					<Alert>
						<RiCheckLine />
						<AlertTitle>{saveNotice}</AlertTitle>
						<AlertDescription>
							Changes are now live across the public portal top bar, footer, and contact references.
						</AlertDescription>
					</Alert>
				) : null}
				{serverError ? (
					<Alert variant="destructive">
						<RiErrorWarningLine />
						<AlertTitle>Could not save settings</AlertTitle>
						<AlertDescription>{serverError}</AlertDescription>
					</Alert>
				) : null}

				<section className="grid gap-3">
					<h2 className="font-semibold">Portal Identity</h2>
					<Card>
						<CardHeader>
							<CardTitle>Identity &amp; Attribution</CardTitle>
							<CardDescription>
								Shown in the top trust bar, page title, and public footer.
							</CardDescription>
						</CardHeader>
						<CardContent className="grid gap-4">
							<div className="grid gap-4 sm:grid-cols-2">
								<FormField
									label="Portal name"
									required
									disabled={updateMutation.isPending}
									value={draft.portalName}
									error={fieldErrors.portalName}
									onValueChange={(v) => updateField('portalName', v)}
								/>
								<FormField
									label="Portal domain"
									required
									disabled={updateMutation.isPending}
									value={draft.portalDomain}
									error={fieldErrors.portalDomain}
									onValueChange={(v) => updateField('portalDomain', v)}
								/>
							</div>
							<FormField
								label="Agency name"
								required
								disabled={updateMutation.isPending}
								value={draft.agencyName}
								error={fieldErrors.agencyName}
								onValueChange={(v) => updateField('agencyName', v)}
							/>
							<FormField
								type="textarea"
								rows={3}
								label="Portal description"
								required
								disabled={updateMutation.isPending}
								value={draft.portalDescription}
								error={fieldErrors.portalDescription}
								onValueChange={(v) => updateField('portalDescription', v)}
							/>
							<FormField
								label="Copyright text"
								required
								disabled={updateMutation.isPending}
								value={draft.copyrightText}
								error={fieldErrors.copyrightText}
								onValueChange={(v) => updateField('copyrightText', v)}
							/>
						</CardContent>
					</Card>
				</section>

				<section className="grid gap-3">
					<h2 className="font-semibold">Address &amp; Official Contact</h2>
					<Card>
						<CardHeader>
							<CardTitle>Primary Office &amp; Channels</CardTitle>
							<CardDescription>
								Displayed in the footer, profile contact section, and exported calendar invites.
							</CardDescription>
						</CardHeader>
						<CardContent className="grid gap-4">
							<div className="grid gap-4 sm:grid-cols-2">
								<FormField
									label="Office name"
									required
									disabled={updateMutation.isPending}
									value={draft.officeName}
									error={fieldErrors.officeName}
									onValueChange={(v) => updateField('officeName', v)}
								/>
								<FormField
									label="Service hours"
									optional
									disabled={updateMutation.isPending}
									value={draft.serviceHoursLabel}
									placeholder="Senin–Jumat, 08:00–16:00 WITA"
									error={fieldErrors.serviceHoursLabel}
									onValueChange={(v) => updateField('serviceHoursLabel', v)}
								/>
							</div>
							<FormField
								label="Office address"
								required
								disabled={updateMutation.isPending}
								value={draft.officeAddress}
								error={fieldErrors.officeAddress}
								onValueChange={(v) => updateField('officeAddress', v)}
							/>
							<div className="grid gap-4 sm:grid-cols-2">
								<FormField
									type="tel"
									label="Office phone"
									required
									disabled={updateMutation.isPending}
									value={draft.officePhone}
									error={fieldErrors.officePhone}
									onValueChange={(v) => updateField('officePhone', v)}
								/>
								<FormField
									type="email"
									label="Official email"
									required
									disabled={updateMutation.isPending}
									value={draft.officialEmail}
									error={fieldErrors.officialEmail}
									onValueChange={(v) => updateField('officialEmail', v)}
								/>
							</div>
							<div className="grid gap-4 sm:grid-cols-2">
								<FormField
									type="tel"
									label="Helpdesk WhatsApp"
									optional
									disabled={updateMutation.isPending}
									value={draft.helpdeskWhatsapp}
									placeholder="0811-4500-112"
									description={
										previewWhatsapp
											? `Normalized link: https://wa.me/${previewWhatsapp}`
											: 'Leading 0 automatically converts to 62.'
									}
									error={fieldErrors.helpdeskWhatsapp}
									onValueChange={(v) => updateField('helpdeskWhatsapp', v)}
								/>
								<FormField
									type="url"
									label="Google Maps URL"
									optional
									disabled={updateMutation.isPending}
									value={draft.officeMapsUrl}
									placeholder="https://maps.google.com/?q=..."
									error={fieldErrors.officeMapsUrl}
									onValueChange={(v) => updateField('officeMapsUrl', v)}
								/>
							</div>
						</CardContent>
					</Card>
				</section>

				<section className="grid gap-3">
					<h2 className="font-semibold">Compliance Notes</h2>
					<Card>
						<CardHeader>
							<CardTitle>Trust &amp; Standards</CardTitle>
							<CardDescription>
								Short regulatory and accessibility notes displayed in the top bar and footer.
							</CardDescription>
						</CardHeader>
						<CardContent className="grid gap-4">
							<FormField
								label="Top bar trust note"
								required
								disabled={updateMutation.isPending}
								value={draft.trustNote}
								error={fieldErrors.trustNote}
								onValueChange={(v) => updateField('trustNote', v)}
							/>
							<FormField
								label="Footer standards note"
								required
								disabled={updateMutation.isPending}
								value={draft.standardsNote}
								error={fieldErrors.standardsNote}
								onValueChange={(v) => updateField('standardsNote', v)}
							/>
						</CardContent>
					</Card>
				</section>

				<section className="grid gap-3">
					<h2 className="font-semibold">Hotlines</h2>
					<HotlinesEditor
						items={draft.hotlines}
						errors={fieldErrors}
						disabled={updateMutation.isPending}
						onChange={(items) => updateField('hotlines', items)}
					/>
				</section>

				<section className="grid gap-3">
					<h2 className="font-semibold">Social Channels</h2>
					<SocialLinksEditor
						items={draft.socialLinks}
						errors={fieldErrors}
						disabled={updateMutation.isPending}
						onChange={(items) => updateField('socialLinks', items)}
					/>
				</section>

				<p className="text-muted-foreground text-xs">
					Last updated {updatedLabel}
					{initialSettings.updatedBy
						? ` by ${initialSettings.updatedBy.displayName}`
						: ' (initial seed)'}
					.
				</p>
			</form>
		</>
	);
}
