import { RiCheckLine, RiErrorWarningLine, RiFileCopyLine, RiRefreshLine } from '@remixicon/react';
import { useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { parseMenuConfig, serializeMenuConfig, type NavMenuItem } from '../model';

export interface NavigationJsonTabProps {
	menus: ReadonlyArray<NavMenuItem>;
	disabled?: boolean;
	onApplyMenus: (menus: NavMenuItem[]) => void;
}

export function NavigationJsonTab({
	menus,
	disabled = false,
	onApplyMenus
}: NavigationJsonTabProps) {
	const [jsonText, setJsonText] = useState(() => serializeMenuConfig(menus));
	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);

	const handleRefreshFromDraft = () => {
		setJsonText(serializeMenuConfig(menus));
		setError(null);
		setNotice('Exported current draft tree to JSON.');
	};

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(jsonText);
			setError(null);
			setNotice('JSON copied to clipboard.');
		} catch {
			setError('Unable to copy to clipboard. Copy the text manually.');
		}
	};

	const handleApply = () => {
		try {
			const parsed = parseMenuConfig(jsonText);
			onApplyMenus(parsed);
			setError(null);
			setNotice(`Applied ${parsed.length} top-level menus to draft. Save to publish.`);
		} catch (err) {
			setNotice(null);
			setError(err instanceof Error ? err.message : 'Invalid menu JSON.');
		}
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle>JSON Schema Import / Export</CardTitle>
				<CardDescription>
					Export the current draft menu tree or paste a validated JSON array to replace the draft
					before saving.
				</CardDescription>
			</CardHeader>
			<CardContent className="grid gap-4">
				{error ? (
					<Alert variant="destructive">
						<RiErrorWarningLine />
						<AlertTitle>Invalid JSON schema</AlertTitle>
						<AlertDescription>{error}</AlertDescription>
					</Alert>
				) : null}
				{notice ? (
					<Alert>
						<RiCheckLine />
						<AlertTitle>{notice}</AlertTitle>
					</Alert>
				) : null}
				<Textarea
					aria-label="Navigation JSON schema"
					value={jsonText}
					onChange={(e) => {
						setJsonText(e.target.value);
						if (notice) setNotice(null);
					}}
					disabled={disabled}
					rows={18}
					className="font-mono text-xs"
					spellCheck={false}
				/>
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<Button
							type="button"
							variant="secondary"
							disabled={disabled}
							onClick={handleRefreshFromDraft}
						>
							<RiRefreshLine />
							Sync from draft
						</Button>
						<Button
							type="button"
							variant="secondary"
							disabled={disabled}
							onClick={() => void handleCopy()}
						>
							<RiFileCopyLine />
							Copy JSON
						</Button>
					</div>
					<Button type="button" disabled={disabled} onClick={handleApply}>
						Apply JSON to draft
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
