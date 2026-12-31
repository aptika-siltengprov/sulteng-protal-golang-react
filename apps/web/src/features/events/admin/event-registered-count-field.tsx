import { RiAddLine, RiSubtractLine } from '@remixicon/react';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

interface EventRegisteredCountFieldProps {
	value: string;
	error?: string;
	showSteppers: boolean;
	disableDecrement: boolean;
	disableIncrement: boolean;
	onChange: (value: string) => void;
	onAdjust: (delta: number) => void;
}

export function EventRegisteredCountField({
	value,
	error,
	showSteppers,
	disableDecrement,
	disableIncrement,
	onChange,
	onAdjust
}: EventRegisteredCountFieldProps) {
	return (
		<Field data-invalid={Boolean(error)}>
			<FieldLabel htmlFor="event-registered-count">Registered count</FieldLabel>
			<div className="flex items-center gap-2">
				<Input
					id="event-registered-count"
					type="number"
					min={0}
					step={1}
					aria-invalid={Boolean(error)}
					aria-describedby={error ? 'event-registered-count-error' : undefined}
					value={value}
					onChange={(e) => onChange(e.target.value)}
				/>
				{showSteppers ? (
					<>
						<Button
							type="button"
							variant="outline"
							size="icon"
							aria-label="Decrease registered count"
							disabled={disableDecrement}
							onClick={() => onAdjust(-1)}
						>
							<RiSubtractLine className="size-4" />
						</Button>
						<Button
							type="button"
							variant="outline"
							size="icon"
							aria-label="Increase registered count"
							disabled={disableIncrement}
							onClick={() => onAdjust(1)}
						>
							<RiAddLine className="size-4" />
						</Button>
					</>
				) : null}
			</div>
			{error ? <FieldError id="event-registered-count-error">{error}</FieldError> : null}
		</Field>
	);
}
