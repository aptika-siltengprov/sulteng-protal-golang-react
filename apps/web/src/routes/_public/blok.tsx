import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { PortalAllBlocksPage } from '@/features/page-blocks';

export const Route = createFileRoute('/_public/blok')({
	head: () => ({
		meta: [
			{ title: 'Katalog Semua Blok Halaman Dinamis — sultengprov.go.id' },
			{
				name: 'description',
				content:
					'Katalog lengkap 22 blok desain modular portal Pemerintah Provinsi Sulawesi Tengah dalam tampilan langsung untuk disusun menjadi halaman dinamis.'
			}
		]
	}),
	component: AllBlocksRoute
});

function AllBlocksRoute() {
	const navigate = useNavigate();
	return <PortalAllBlocksPage onNavigate={(to) => void navigate({ to })} />;
}
