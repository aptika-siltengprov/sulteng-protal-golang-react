export type PortalRoute =
	| '/'
	| '/profil'
	| '/layanan'
	| '/berita'
	| '/acara'
	| '/media'
	| '/transparansi'
	| '/ppid'
	| '/blok'
	| '/halaman';

export interface PortalNavigateTarget {
	to: PortalRoute;
	hash?: string;
	search?: {
		type?: string;
		video?: string;
		photo?: string;
		service?: string;
		reg?: string;
		sector?: string;
		umkm?: string;
		doc?: string;
	};
}

export type PortalNavigateFn = (routeOrTarget: PortalRoute | PortalNavigateTarget) => void;
