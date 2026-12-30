import { RiAddLine } from '@remixicon/react';
import { FormField } from '@/components/common/forms';
import { Button } from '@/components/ui/button';
import type { NavMegaSpotlight } from '../model';

export interface SpotlightEditorProps {
	spotlight: NavMegaSpotlight | undefined;
	disabled: boolean;
	onChange: (next: NavMegaSpotlight | undefined) => void;
}

export function SpotlightEditor({ spotlight, disabled, onChange }: SpotlightEditorProps) {
	if (!spotlight) {
		return (
			<div className="border-border flex items-center justify-between gap-3 border-t border-dashed pt-4">
				<div>
					<h3 className="text-foreground text-sm font-semibold">Spotlight Card</h3>
					<p className="text-muted-foreground text-xs">
						Optional featured card rendered inside the mega-menu panel.
					</p>
				</div>
				<Button
					type="button"
					variant="secondary"
					size="sm"
					disabled={disabled}
					onClick={() =>
						onChange({
							kicker: 'Featured',
							title: 'Spotlight Title',
							description: 'Short summary for this mega-menu section.',
							ctaLabel: 'Learn more',
							href: '/'
						})
					}
				>
					<RiAddLine />
					Add spotlight
				</Button>
			</div>
		);
	}

	const patch = (next: Partial<NavMegaSpotlight>) => onChange({ ...spotlight, ...next });

	return (
		<div className="border-border grid gap-3 border-t border-dashed pt-4">
			<div className="flex items-center justify-between gap-2">
				<h3 className="text-foreground text-sm font-semibold">Spotlight Card</h3>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="text-destructive hover:text-destructive"
					disabled={disabled}
					onClick={() => onChange(undefined)}
				>
					Clear spotlight
				</Button>
			</div>
			<div className="grid gap-3 sm:grid-cols-2">
				<FormField
					id="spotlight-kicker"
					label="Kicker"
					value={spotlight.kicker}
					disabled={disabled}
					onValueChange={(kicker) => patch({ kicker })}
				/>
				<FormField
					id="spotlight-title"
					label="Title"
					value={spotlight.title}
					disabled={disabled}
					onValueChange={(title) => patch({ title })}
				/>
			</div>
			<FormField
				id="spotlight-description"
				type="textarea"
				label="Description"
				rows={2}
				value={spotlight.description}
				disabled={disabled}
				onValueChange={(description) => patch({ description })}
			/>
			<div className="grid gap-3 sm:grid-cols-2">
				<FormField
					id="spotlight-cta"
					label="Spotlight CTA label"
					value={spotlight.ctaLabel}
					disabled={disabled}
					onValueChange={(ctaLabel) => patch({ ctaLabel })}
				/>
				<FormField
					id="spotlight-href"
					label="Spotlight CTA href"
					value={spotlight.href}
					disabled={disabled}
					onValueChange={(href) => patch({ href })}
				/>
			</div>
		</div>
	);
}
