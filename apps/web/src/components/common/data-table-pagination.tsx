import {
	RiArrowLeftDoubleLine,
	RiArrowLeftSLine,
	RiArrowRightDoubleLine,
	RiArrowRightSLine
} from '@remixicon/react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select';

interface DataTablePaginationProps {
	canPrevious: boolean;
	canNext: boolean;
	currentPage: number;
	maxPages: number;
	rowsCount: number;
	pageSize: number;
	pageSizeOptions: number[];
	showPageSize?: boolean;
	onPrevious: () => void;
	onNext: () => void;
	onFirst: () => void;
	onLast: () => void;
	onGoToPage: (page: number) => void;
	onPageSizeChange: (pageSize: number) => void;
}

export function DataTablePagination({
	canPrevious,
	canNext,
	currentPage,
	maxPages,
	rowsCount,
	pageSize,
	pageSizeOptions,
	showPageSize = true,
	onPrevious,
	onNext,
	onFirst,
	onLast,
	onGoToPage,
	onPageSizeChange
}: DataTablePaginationProps) {
	const [goToPage, setGoToPage] = React.useState('');
	const canFirst = canPrevious;
	const canLast = canNext;

	const startRow = rowsCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
	const endRow = Math.min(currentPage * pageSize, rowsCount);

	const handleGoToPage = () => {
		const trimmed = goToPage.trim();
		if (!trimmed) {
			return;
		}
		const value = Number(trimmed);
		if (!Number.isFinite(value)) {
			setGoToPage('');
			return;
		}
		const next = Math.min(Math.max(1, Math.round(value)), maxPages);
		setGoToPage('');
		if (next !== currentPage) {
			onGoToPage(next);
		}
	};

	return (
		<div className="text-foreground flex flex-wrap items-center justify-between gap-3 text-sm">
			<span className="text-muted-foreground text-sm">
				Page {currentPage} of {maxPages} · Showing {startRow}–{endRow} of {rowsCount}
			</span>

			<div className="flex flex-wrap items-center gap-3">
				<div className="flex items-center gap-1.5">
					<span className="text-muted-foreground text-sm">Go to page</span>
					<Input
						type="number"
						min={1}
						max={maxPages}
						aria-label="Go to page"
						className="h-8 w-16"
						value={goToPage}
						onChange={(event) => setGoToPage(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === 'Enter') {
								event.preventDefault();
								handleGoToPage();
							}
						}}
						onBlur={handleGoToPage}
						placeholder={currentPage.toString()}
					/>
				</div>

				{showPageSize ? (
					<Select
						value={String(pageSize)}
						onValueChange={(value) => {
							if (value) {
								onPageSizeChange(Number(value));
							}
						}}
					>
						<SelectTrigger aria-label="Rows per page" className="h-8 w-28">
							<SelectValue>{pageSize} / page</SelectValue>
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								{pageSizeOptions.map((size) => (
									<SelectItem key={size} value={String(size)}>
										{size} / page
									</SelectItem>
								))}
							</SelectGroup>
						</SelectContent>
					</Select>
				) : null}

				<div role="group" aria-label="Pagination" className="inline-flex -space-x-px">
					<Button
						type="button"
						variant="outline"
						size="icon"
						onClick={onFirst}
						disabled={!canFirst}
						aria-label="First page"
						className="rounded-r-none focus-visible:z-10"
					>
						<RiArrowLeftDoubleLine />
					</Button>
					<Button
						type="button"
						variant="outline"
						size="icon"
						onClick={onPrevious}
						disabled={!canPrevious}
						aria-label="Previous page"
						className="rounded-none focus-visible:z-10"
					>
						<RiArrowLeftSLine />
					</Button>
					<Button
						type="button"
						variant="outline"
						size="icon"
						onClick={onNext}
						disabled={!canNext}
						aria-label="Next page"
						className="rounded-none focus-visible:z-10"
					>
						<RiArrowRightSLine />
					</Button>
					<Button
						type="button"
						variant="outline"
						size="icon"
						onClick={onLast}
						disabled={!canLast}
						aria-label="Last page"
						className="rounded-l-none focus-visible:z-10"
					>
						<RiArrowRightDoubleLine />
					</Button>
				</div>
			</div>
		</div>
	);
}
