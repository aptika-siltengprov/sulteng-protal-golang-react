import { RiCheckLine, RiErrorWarningLine, RiRefreshLine, RiResetLeftLine, RiSave3Fill } from '@remixicon/react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useState } from 'react';
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { FormField } from '@/components/common/forms';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { isAdministrator as hasAdministratorRole, type StaffMember } from '@/features/auth';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import {
	NAV_VARIANTS,
	toNavigationDraft,
	type AdminPortalNavigation,
	type NavVariantMeta,
	type NavigationDraft
} from '../model';
import {
	NavigationApiError,
	adminNavigationQueryOptions,
	useUpdateAdminNavigationMutation
} from '../queries';
import { MenuTreeBuilder } from './menu-tree-builder';
import { NavigationJsonTab } from './navigation-json-tab';
import { NavigationPreview, type NavigationPreviewHeaderProps } from './navigation-preview';
import type { ReactNode } from 'react';

export interface NavigationAdminPageProps {
	currentStaff: StaffMember;
	client?: typeof defaultApiClient;
	renderPreviewHeader: (props: NavigationPreviewHeaderProps) => ReactNode;
	onSessionExpired?: () => void;
}

export function NavigationAdminPage({
	currentStaff,
	client = defaultApiClient,
	renderPreviewHeader,
	onSessionExpired
}: NavigationAdminPageProps) {
	const isAdministrator = hasAdministratorRole(currentStaff.roles);
	const [saveNotice, setSaveNotice] = useState<string | null>(null);

	const navQuery = useQuery({
		...adminNavigationQueryOptions(client),
		enabled: isAdministrator
	});

	if (!isAdministrator) {
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertTitle>Administrator access required</AlertTitle>
				<AlertDescription>
					Only Staff Members with the administrator Role can view and update Portal Navigation.
				</AlertDescription>
			</Alert>
		);
	}

	if (navQuery.isPending) {
		return (
			<>
				<Skeleton className="h-40 w-full" />
				<Skeleton className="h-48 w-full" />
				<Skeleton className="h-72 w-full" />
			</>
		);
	}

	if (navQuery.isError || !navQuery.data) {
		const message =
			navQuery.error instanceof Error
				? navQuery.error.message
				: 'Unable to load portal navigation.';
		return (
			<Alert variant="destructive">
				<RiErrorWarningLine />
				<AlertTitle>Unable to load Portal Navigation</AlertTitle>
				<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
					<span>{message}</span>
					<Button type="button" variant="secondary" onClick={() => void navQuery.refetch()}>
						Retry
					</Button>
				</AlertDescription>
			</Alert>
		);
	}

	return (
		<NavigationEditor
			key={`${navQuery.data.version}:${navQuery.data.updatedAt}`}
			initialNavigation={navQuery.data}
			client={client}
			renderPreviewHeader={renderPreviewHeader}
			saveNotice={saveNotice}
			onSaveNoticeChange={setSaveNotice}
			onReloadLatest={() => {
				setSaveNotice(null);
				return navQuery.refetch();
			}}
			onSessionExpired={onSessionExpired}
		/>
	);
}

interface NavigationEditorProps {
	initialNavigation: AdminPortalNavigation;
	client: typeof defaultApiClient;
	renderPreviewHeader: (props: NavigationPreviewHeaderProps) => ReactNode;
	saveNotice: string | null;
	onSaveNoticeChange: (notice: string | null) => void;
	onReloadLatest: () => Promise<unknown>;
	onSessionExpired?: () => void;
}

function NavigationEditor({
	initialNavigation,
	client,
	renderPreviewHeader,
	saveNotice,
	onSaveNoticeChange,
	onReloadLatest,
	onSessionExpired
}: NavigationEditorProps) {
	const [draft, setDraft] = useState<NavigationDraft>(() => toNavigationDraft(initialNavigation));
	const [discardVersion, setDiscardVersion] = useState(0);
	const [conflictError, setConflictError] = useState<string | null>(null);
	const [validationError, setValidationError] = useState<string | null>(null);
	const [serverError, setServerError] = useState<string | null>(null);
	const [isReloading, setIsReloading] = useState(false);

	const initialSerialized = JSON.stringify({
		variant: initialNavigation.variant,
		cta: initialNavigation.cta,
		menus: initialNavigation.menus
	});
	const isDirty = JSON.stringify(draft) !== initialSerialized;

	const updateMutation = useUpdateAdminNavigationMutation(client);

	const clearErrors = () => {
		setConflictError(null);
		setValidationError(null);
		setServerError(null);
	};

	const updateDraft = (updater: (prev: NavigationDraft) => NavigationDraft) => {
		setDraft(updater);
		onSaveNoticeChange(null);
	};

	const handleDiscard = () => {
		setDraft(toNavigationDraft(initialNavigation));
		setDiscardVersion((prev) => prev + 1);
		clearErrors();
		onSaveNoticeChange(null);
	};

	const handleReload = async () => {
		setIsReloading(true);
		try {
			await onReloadLatest();
			clearErrors();
		} finally {
			setIsReloading(false);
		}
	};

	const handleSave = () => {
		clearErrors();
		onSaveNoticeChange(null);
		updateMutation.mutate(
			{
				variant: draft.variant,
				cta: {
					label: draft.cta.label.trim(),
					href: draft.cta.href.trim(),
					visible: draft.cta.visible
				},
				menus: draft.menus,
				version: initialNavigation.version
			},
			{
				onSuccess: () => {
					onSaveNoticeChange('Portal navigation saved.');
				},
				onError: (error) => {
					if (error instanceof NavigationApiError) {
						if (error.status === 401) {
							onSessionExpired?.();
							return;
						}
						if (error.status === 409) {
							setConflictError(
								error.message ||
									'A newer version of Portal Navigation was saved by another administrator.'
							);
							return;
						}
						if (error.status === 422) {
							setValidationError(
								error.message || 'Validation failed. Check your navigation config.'
							);
							return;
						}
					}
					setServerError(
						error instanceof Error ? error.message : 'Unable to save portal navigation.'
					);
				}
			}
		);
	};

	const updatedLabel = format(new Date(initialNavigation.updatedAt), 'PPP p');

	return (
		<>
			<HeaderActions>
				{isDirty ? (
					<Button
						type="button"
						variant="secondary"
						disabled={updateMutation.isPending}
						onClick={handleDiscard}
					>
            <RiResetLeftLine />
						Discard
					</Button>
				) : null}
				<Button type="button" disabled={updateMutation.isPending || !isDirty} onClick={handleSave}>
					<RiSave3Fill />
					{updateMutation.isPending ? 'Saving...' : 'Save'}
				</Button>
			</HeaderActions>

			<div className="flex flex-wrap items-center justify-between gap-2">
				<p className="text-muted-foreground text-xs">
					Last updated {updatedLabel}
					{initialNavigation.updatedBy
						? ` by ${initialNavigation.updatedBy.displayName}`
						: ' (initial seed)'}{' '}
					· v{initialNavigation.version}
				</p>
				{isDirty ? <Badge variant="secondary">Unsaved changes</Badge> : null}
			</div>

			{saveNotice ? (
				<Alert>
					<RiCheckLine />
					<AlertTitle>{saveNotice}</AlertTitle>
					<AlertDescription>Changes are now live across the public portal header.</AlertDescription>
				</Alert>
			) : null}

			{conflictError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine />
					<AlertTitle>Conflict detected</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
						<span>{conflictError}</span>
						<Button
							type="button"
							variant="secondary"
							disabled={isReloading}
							onClick={() => void handleReload()}
						>
							<RiRefreshLine />
							{isReloading ? 'Reloading...' : 'Reload'}
						</Button>
					</AlertDescription>
				</Alert>
			) : null}

			{validationError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine />
					<AlertTitle>Validation error</AlertTitle>
					<AlertDescription>{validationError}</AlertDescription>
				</Alert>
			) : null}

			{serverError ? (
				<Alert variant="destructive">
					<RiErrorWarningLine />
					<AlertTitle>Could not save portal navigation</AlertTitle>
					<AlertDescription>{serverError}</AlertDescription>
				</Alert>
			) : null}

			<Tabs defaultValue="builder" className="grid gap-6">
				<TabsList className="w-fit">
					<TabsTrigger value="builder">Builder</TabsTrigger>
					<TabsTrigger value="json">JSON Schema</TabsTrigger>
				</TabsList>

				<TabsContent value="builder" className="grid gap-6">
					<section className="grid gap-3">
						<h2 className="font-semibold">Navigation Mode</h2>
						<div className="grid gap-4 md:grid-cols-2">
							{NAV_VARIANTS.map((meta) => (
								<VariantOptionCard
									key={meta.id}
									meta={meta}
									isSelected={draft.variant === meta.id}
									disabled={updateMutation.isPending}
									onSelect={() => updateDraft((prev) => ({ ...prev, variant: meta.id }))}
								/>
							))}
						</div>
					</section>

					<section className="grid gap-3">
						<h2 className="font-semibold">Live Preview</h2>
						<NavigationPreview
							variant={draft.variant}
							cta={draft.cta}
							menus={draft.menus}
							renderHeader={renderPreviewHeader}
						/>
					</section>

					<section className="grid gap-3">
						<h2 className="font-semibold">Primary CTA</h2>
						<Card>
							<CardHeader>
								<CardTitle>Header Action Button</CardTitle>
								<CardDescription>
									Configure the primary call-to-action button shown at the right edge of the public
									header.
								</CardDescription>
							</CardHeader>
							<CardContent className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
								<FormField
									id="cta-label"
									label="CTA label"
									value={draft.cta.label}
									disabled={updateMutation.isPending}
									onValueChange={(label) =>
										updateDraft((prev) => ({
											...prev,
											cta: { ...prev.cta, label }
										}))
									}
								/>
								<FormField
									id="cta-href"
									label="CTA href"
									value={draft.cta.href}
									disabled={updateMutation.isPending}
									onValueChange={(href) =>
										updateDraft((prev) => ({
											...prev,
											cta: { ...prev.cta, href }
										}))
									}
								/>
								<FormField
									id="cta-visible"
									type="switch"
									label="Visible"
									className="w-auto pb-2"
									checked={draft.cta.visible}
									disabled={updateMutation.isPending}
									onCheckedChange={(visible) =>
										updateDraft((prev) => ({
											...prev,
											cta: { ...prev.cta, visible }
										}))
									}
								/>
							</CardContent>
						</Card>
					</section>

					<section className="grid gap-3">
						<h2 className="font-semibold">Menu Hierarchy</h2>
						<MenuTreeBuilder
							key={discardVersion}
							menus={draft.menus}
							disabled={updateMutation.isPending}
							onChange={(nextMenus) => updateDraft((prev) => ({ ...prev, menus: nextMenus }))}
						/>
					</section>
				</TabsContent>

				<TabsContent value="json">
					<NavigationJsonTab
						key={`${initialNavigation.version}-${discardVersion}`}
						menus={draft.menus}
						disabled={updateMutation.isPending}
						onApplyMenus={(nextMenus) => updateDraft((prev) => ({ ...prev, menus: nextMenus }))}
					/>
				</TabsContent>
			</Tabs>
		</>
	);
}

interface VariantOptionCardProps {
	meta: NavVariantMeta;
	isSelected: boolean;
	disabled: boolean;
	onSelect: () => void;
}

function VariantOptionCard({ meta, isSelected, disabled, onSelect }: VariantOptionCardProps) {
	return (
		<button
			type="button"
			aria-pressed={isSelected}
			disabled={disabled}
			onClick={onSelect}
			className={`border-border bg-card hover:bg-accent/40 grid gap-1.5 rounded-lg border p-4 text-left transition-colors ${
				isSelected ? 'border-primary ring-primary/30 ring-1' : ''
			}`}
		>
			<div className="flex items-center justify-between gap-2">
				<span className="text-foreground text-sm font-semibold">{meta.name}</span>
				{isSelected ? <Badge>Active</Badge> : <Badge variant="outline">Select</Badge>}
			</div>
			<p className="text-muted-foreground text-xs">{meta.summary}</p>
		</button>
	);
}
