export interface LeaderProfile {
	id: string;
	role: string;
	name: string;
	term: string;
	portrait: string;
	portraitAlt: string;
	education: string;
	previousRole: string;
	statement: string;
}

export type OpdCluster =
	'Semua Unit' | 'Sekretariat & Pengawasan' | 'Pelayanan Dasar' | 'Ekonomi & Infrastruktur';

export interface OpdAgency {
	id: string;
	code: string;
	name: string;
	cluster: Exclude<OpdCluster, 'Semua Unit'>;
	headName: string;
	address: string;
	phone: string;
	serviceCount: number;
	mandate: string;
}

export interface HistoryMilestone {
	year: string;
	title: string;
	summary: string;
}

export interface OfflineServiceCounter {
	id: string;
	name: string;
	region: string;
	address: string;
	hours: string;
	phone: string;
	assistedDigital: string;
	services: string;
}

export function filterOpdAgencies(
	agencies: readonly OpdAgency[],
	cluster: OpdCluster,
	rawQuery = ''
): OpdAgency[] {
	const q = rawQuery.trim().toLowerCase();
	return agencies.filter((agency) => {
		const clusterMatch = cluster === 'Semua Unit' || agency.cluster === cluster;
		if (!clusterMatch) return false;
		if (!q) return true;
		const haystack =
			`${agency.code} ${agency.name} ${agency.headName} ${agency.mandate} ${agency.cluster}`.toLowerCase();
		return haystack.includes(q);
	});
}
