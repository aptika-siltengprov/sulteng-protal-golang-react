export type PpidClassification =
	| 'Semua Dokumen'
	| 'Informasi Berkala'
	| 'Informasi Setiap Saat'
	| 'Informasi Serta-Merta'
	| 'Informasi Dikecualikan';

export interface PpidDocument {
	id: string;
	code: string;
	title: string;
	classification: Exclude<PpidClassification, 'Semua Dokumen'>;
	year: string;
	unit: string;
	fileSize: string;
	summary: string;
	legalBasis: string;
}

export interface ServiceTicket {
	code: string;
	applicantName: string;
	requestType: string;
	submittedAt: string;
	status: string;
	unit: string;
	note: string;
	isAnonymous?: boolean;
	isConfidential?: boolean;
	location?: string;
	officerName?: string;
	slaDeadline?: string;
}

export interface NoWrongDoorCategory {
	id: string;
	label: string;
	routedUnit: string;
	jurisdictionNote: string;
	slaLabel: string;
	officerName: string;
	officerAddress: string;
}

export interface PpidRequestFormValues {
	fullName: string;
	email: string;
	phone: string;
	requestType: string;
	details: string;
	issueCategoryId?: string;
	location?: string;
	isAnonymous?: boolean;
	isConfidential?: boolean;
}

export interface PpidRequestFormErrors {
	fullName?: string;
	email?: string;
	phone?: string;
	location?: string;
	details?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[0-9+\-\s()]{9,18}$/;

export function filterByClassification<T extends { classification?: string }>(
	items: readonly T[],
	activeCategory: string,
	allLabel: string
): T[] {
	if (activeCategory === allLabel) {
		return [...items];
	}
	return items.filter((item) => item.classification === activeCategory);
}

export function validatePpidRequestForm(values: PpidRequestFormValues): PpidRequestFormErrors {
	const errors: PpidRequestFormErrors = {};
	const isComplaint = values.requestType === 'Pengaduan Layanan Publik (SP4N)';
	const allowAnonymous = isComplaint && Boolean(values.isAnonymous);

	if (!allowAnonymous) {
		if (values.fullName.trim().length < 3) {
			errors.fullName = 'Masukkan nama lengkap pemohon minimal 3 karakter.';
		}

		if (!EMAIL_REGEX.test(values.email.trim())) {
			errors.email = 'Masukkan alamat email aktif yang valid untuk bukti registrasi.';
		}

		if (!PHONE_REGEX.test(values.phone.trim())) {
			errors.phone = 'Masukkan nomor telepon / WhatsApp aktif (9–18 digit).';
		}
	} else {
		if (values.email.trim().length > 0 && !EMAIL_REGEX.test(values.email.trim())) {
			errors.email = 'Format email tidak valid (atau kosongkan jika ingin anonim penuh).';
		}
		if (values.phone.trim().length > 0 && !PHONE_REGEX.test(values.phone.trim())) {
			errors.phone = 'Format telepon tidak valid (atau kosongkan jika ingin anonim penuh).';
		}
	}

	if (isComplaint && (!values.location || values.location.trim().length < 3)) {
		errors.location =
			'Masukkan lokasi kejadian (Kabupaten/Kota & Kecamatan) agar laporan cepat diteruskan.';
	}

	if (values.details.trim().length < 20) {
		errors.details = 'Tuliskan uraian permohonan atau laporan minimal 20 karakter.';
	}

	return errors;
}

export function generateTicketCode(existingCount: number): string {
	const sequence = 850 + existingCount;
	return `REG-2026-${String(sequence).padStart(4, '0')}`;
}

export function lookupTicket(
	tickets: readonly ServiceTicket[],
	rawCode: string
): ServiceTicket | null {
	const normalized = rawCode.trim().toUpperCase();
	if (!normalized) {
		return null;
	}
	return tickets.find((ticket) => ticket.code.toUpperCase() === normalized) ?? null;
}

export function resolveNoWrongDoorUnit(
	categories: readonly NoWrongDoorCategory[],
	categoryId?: string
): NoWrongDoorCategory {
	return categories.find((cat) => cat.id === categoryId) ?? categories[0]!;
}
