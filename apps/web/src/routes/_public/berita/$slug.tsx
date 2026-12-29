import { createFileRoute } from '@tanstack/react-router';
import { NEWS_ARTICLES, PortalArticleDetailPage } from '@/features/portal';

export const Route = createFileRoute('/_public/berita/$slug')({
	head: ({ params }) => {
		const match = NEWS_ARTICLES.find((item) => item.id.toLowerCase() === params.slug.toLowerCase());
		return {
			meta: [
				{
					title: match
						? `${match.title} — sultengprov.go.id`
						: 'Artikel Tidak Ditemukan — sultengprov.go.id'
				},
				{
					name: 'description',
					content: match
						? match.excerpt
						: 'Publikasi yang Anda cari tidak tersedia di portal resmi Pemerintah Provinsi Sulawesi Tengah.'
				}
			]
		};
	},
	component: ArticleDetailRoute
});

function ArticleDetailRoute() {
	const { slug } = Route.useParams();
	return <PortalArticleDetailPage slug={slug} />;
}
