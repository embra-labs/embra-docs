// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { satteri } from '@astrojs/markdown-satteri';
import { sidebar } from './src/sidebar.mjs';
import { embraMarkdown } from './src/lib/markdown.mjs';

// Ties the docs to the same organization @id declared on embra.cloud.
const siteGraph = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	'@id': 'https://docs.embra.cloud/#website',
	url: 'https://docs.embra.cloud/',
	name: 'Embra Docs',
	inLanguage: ['vi', 'en'],
	publisher: {
		'@type': 'Organization',
		'@id': 'https://embra.cloud/#org',
		name: 'Embra Cloud',
		url: 'https://embra.cloud/',
	},
};

export default defineConfig({
	site: 'https://docs.embra.cloud',
	markdown: { processor: satteri({ hastPlugins: [embraMarkdown] }) },
	integrations: [
		starlight({
			title: 'Embra Docs',
			description:
				'Tài liệu Embra: hosting app kèm Postgres riêng cho Việt Nam. Deploy từ GitHub, migration có cổng duyệt, backup và restore.',
			favicon: '/favicon.svg',
			head: [
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: 'any' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
				{ tag: 'meta', attrs: { name: 'theme-color', content: '#232323' } },
				{ tag: 'meta', attrs: { property: 'og:image', content: 'https://embra.cloud/og-home.png?v=20261221' } },
				{ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
				{ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
				{ tag: 'meta', attrs: { property: 'og:image:alt', content: 'Embra: hosting app và PostgreSQL tại Việt Nam, nơi agent ship lên production' } },
				{ tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
				{ tag: 'meta', attrs: { name: 'twitter:image', content: 'https://embra.cloud/og-home.png?v=20261221' } },
				{ tag: 'script', attrs: { type: 'application/ld+json' }, content: JSON.stringify(siteGraph) },
			],
			defaultLocale: 'root',
			locales: {
				root: { label: 'Tiếng Việt', lang: 'vi' },
				en: { label: 'English', lang: 'en' },
			},
			social: [
				{ icon: 'external', label: 'embra.cloud', href: 'https://embra.cloud/' },
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/embra-labs' },
				{ icon: 'open-book', label: 'Blog', href: 'https://embra.cloud/engineering/' },
			],
			customCss: ['./src/styles/fonts.css', './src/styles/theme.css', './src/styles/home.css'],
			components: {
				SiteTitle: './src/components/SiteTitle.astro',
				Hero: './src/components/Hero.astro',
				PageTitle: './src/components/PageTitle.astro',
			},
			expressiveCode: {
				themes: ['github-dark', 'github-light'],
				// Code sits on the sunk grey inside a hairline, as on embra.cloud; no drop shadow.
				styleOverrides: {
					borderRadius: '8px',
					borderColor: 'var(--line)',
					codeBackground: 'var(--surface-sunk)',
					frames: {
						frameBoxShadowCssValue: 'none',
						editorTabBarBackground: 'var(--surface)',
						editorTabBarBorderBottomColor: 'var(--line)',
						editorActiveTabBackground: 'var(--surface)',
						editorActiveTabIndicatorTopColor: 'transparent',
						editorActiveTabIndicatorBottomColor: 'var(--ink)',
						editorBackground: 'var(--surface-sunk)',
						terminalBackground: 'var(--surface-sunk)',
						terminalTitlebarBackground: 'var(--surface)',
						terminalTitlebarBorderBottomColor: 'var(--line)',
						terminalTitlebarDotsOpacity: '0.35',
					},
				},
			},
			lastUpdated: true,
			sidebar,
		}),
	],
});
