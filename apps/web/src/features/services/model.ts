export type ServiceCategory =
	| 'Semua Layanan'
	| 'Pajak & Kendaraan'
	| 'Pendidikan & Beasiswa'
	| 'Kesehatan & Sosial'
	| 'Pekerjaan & Vokasi'
	| 'Perizinan & UMKM'
	| 'Transportasi & Kependudukan'
	| 'Pengaduan';

export type CitizenPersona =
	'Semua Warga' | 'Warga Umum' | 'Pelaku Usaha' | 'Pencari Kerja' | 'Pelajar & Mahasiswa';

export type LifeEventStage =
	| 'Semua Kebutuhan'
	| 'Pajak & Kendaraan'
	| 'Sekolah & Kuliah'
	| 'Kesehatan & Bantuan'
	| 'Cari Kerja & Keterampilan'
	| 'Memulai Usaha'
	| 'Transportasi & Identitas'
	| 'Lapor Masalah';

export interface PublicServiceItem {
	id: string;
	index: string;
	title: string;
	category: Exclude<ServiceCategory, 'Semua Layanan'>;
	lifeEvent: Exclude<LifeEventStage, 'Semua Kebutuhan'>;
	personas: Exclude<CitizenPersona, 'Semua Warga'>[];
	jurisdiction: 'Kewenangan Provinsi' | 'Rujukan Satu Pintu (Kab/Kota)';
	jurisdictionNote: string;
	sla: string;
	fee: string;
	channel: string;
	summary: string;
	requirements: string[];
	procedures: string[];
	serviceProduct: string;
	complaintChannel: string;
	agency: string;
	actionLabel: string;
	featured?: boolean;
}

export function filterServices(
	services: readonly PublicServiceItem[],
	persona: CitizenPersona,
	lifeEvent: LifeEventStage,
	rawQuery = '',
	category: ServiceCategory = 'Semua Layanan'
): PublicServiceItem[] {
	const q = rawQuery.trim().toLowerCase();
	return services.filter((service) => {
		const personaMatch = persona === 'Semua Warga' || service.personas.includes(persona);
		if (!personaMatch) return false;

		const lifeEventMatch = lifeEvent === 'Semua Kebutuhan' || service.lifeEvent === lifeEvent;
		if (!lifeEventMatch) return false;

		const categoryMatch = category === 'Semua Layanan' || service.category === category;
		if (!categoryMatch) return false;

		if (!q) return true;
		const haystack = [
			service.title,
			service.category,
			service.lifeEvent,
			service.summary,
			service.agency,
			service.fee,
			service.serviceProduct,
			service.jurisdictionNote,
			...service.requirements
		]
			.join(' ')
			.toLowerCase();
		return haystack.includes(q);
	});
}
