export interface FiscalSubProgram {
	name: string;
	allocatedT: string;
	realizedT: string;
	percent: number;
}

export interface ApbdSector {
	id: string;
	code: string;
	title: string;
	allocatedBillion: number;
	realizedBillion: number;
	summary: string;
	auditNote: string;
	documentRef: string;
	subPrograms: FiscalSubProgram[];
}

export type UmkmCategory =
	'Semua Produk' | 'Wastra & Kerajinan' | 'Kuliner & Olahan' | 'Komoditas Unggulan';

export interface UmkmProduct {
	id: string;
	name: string;
	category: Exclude<UmkmCategory, 'Semua Produk'>;
	producer: string;
	region: string;
	nibStatus: string;
	priceRange: string;
	description: string;
	contactHandle: string;
	image?: string;
	imageAlt?: string;
	code: string;
}

export interface JdihRegulation {
	id: string;
	number: string;
	type: 'Perda' | 'Pergub' | 'Raperda';
	year: string;
	title: string;
	status: 'Berlaku' | 'Uji Publik' | 'Diubah Sebagian';
	topic: string;
	summary: string;
	keyPoints: string[];
	effectiveDate: string;
	unit: string;
}

export interface LpseTender {
	id: string;
	code: string;
	packageName: string;
	agency: string;
	method: string;
	hpsBillion: string;
	contractValue: string;
	winner: string;
	status: 'Pelaksanaan Kontrak' | 'Evaluasi Penawaran' | 'Selesai Diaudit';
	year: string;
}

export interface OpenDataset {
	id: string;
	code: string;
	title: string;
	domain: 'Demografi' | 'Kesehatan' | 'Ekonomi & Pangan' | 'Infrastruktur' | 'Kinerja Layanan';
	updatedAt: string;
	format: 'CSV' | 'CSV & XLSX';
	rowCount: string;
	agency: string;
	summary: string;
	headers: string[];
	rows: string[][];
}

export interface AuditedFinancialReport {
	id: string;
	code: string;
	title: string;
	period: string;
	auditorOpinion: string;
	summary: string;
	highlights: ReadonlyArray<{ label: string; value: string }>;
}

export function computeBudgetUtilization(realized: number, allocated: number): number {
	if (allocated <= 0 || realized < 0) {
		return 0;
	}
	const pct = (realized / allocated) * 100;
	return Math.min(100, Math.round(pct * 10) / 10);
}

export function formatBillionRupiah(amountBillion: number): string {
	if (amountBillion >= 1000) {
		const trillion = amountBillion / 1000;
		return `Rp ${trillion.toFixed(2).replace('.', ',')} T`;
	}
	return `Rp ${Math.round(amountBillion)} M`;
}

export function filterJdihRegulations(
	regulations: readonly JdihRegulation[],
	typeFilter: 'Semua Regulasi' | 'Perda' | 'Pergub' | 'Raperda',
	rawQuery = ''
): JdihRegulation[] {
	const q = rawQuery.trim().toLowerCase();
	return regulations.filter((reg) => {
		const typeMatch = typeFilter === 'Semua Regulasi' || reg.type === typeFilter;
		if (!typeMatch) return false;
		if (!q) return true;
		const haystack =
			`${reg.number} ${reg.type} ${reg.title} ${reg.topic} ${reg.summary} ${reg.unit}`.toLowerCase();
		return haystack.includes(q);
	});
}

export function filterUmkmByCategory<T extends { category?: string }>(
	items: readonly T[],
	activeCategory: string,
	allLabel: string
): T[] {
	if (activeCategory === allLabel) {
		return [...items];
	}
	return items.filter((item) => item.category === activeCategory);
}
