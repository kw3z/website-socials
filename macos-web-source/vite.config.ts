import { svelte } from '@sveltejs/vite-plugin-svelte';
import UnpluginIcons from 'unplugin-icons/vite';
import { defineConfig } from 'vite';
import { imagetools } from 'vite-imagetools';
import { VitePWA } from 'vite-plugin-pwa';


export default defineConfig({
	base: '/macos-desktop/',
	build: {
		outDir: '../public/macos-desktop',
		emptyOutDir: true,
	},
	plugins: [
		svelte(),
		UnpluginIcons({ autoInstall: true, compiler: 'svelte' }),
		VitePWA({
			// Let vite-plugin-pwa handle the web manifest + registration, but write
			// our own service worker (src/sw.ts) powered by Serwist instead of
			// workbox's generateSW. The precache list is injected as self.__WB_MANIFEST.
			strategies: 'injectManifest',
			srcDir: 'src',
			filename: 'sw.ts',
			includeAssets: [
				'robots.txt',
				'apple-logo.svg',
				'cover-image.png',
				'cursors/(normal|link|text|help)-select.svg',
				'**/*.mp3',
			],
			manifest: {
				name: 'Quesz Desktop — macOS Web',
				short_name: 'Quesz Desktop',
				theme_color: '#ffffff',
				description: 'Quesz’s customized macOS Web desktop simulation',
				icons: [
					{
						src: 'apple-logo.svg',
						sizes: 'any',
						type: 'image/svg+xml',
						purpose: 'any maskable',
					},
					{
						src: 'app-icons/finder/128.png',
						sizes: '128x128',
						type: 'image/png',
					},
					{
						src: 'app-icons/finder/192.png',
						sizes: '192x192',
						type: 'image/png',
					},
					{
						src: 'app-icons/finder/256.png',
						sizes: '256x256',
						type: 'image/png',
					},
					{
						src: 'app-icons/finder/512.png',
						sizes: '512x512',
						type: 'image/png',
					},
					{
						src: 'app-icons/finder/512.png',
						sizes: '512x512',
						type: 'image/png',
						purpose: 'any maskable',
					},
				],
			},
		}),
		imagetools(),
	],
	resolve: {
		alias: {
			'🍎': new URL('./src/', import.meta.url).pathname,
		},
	},
	// Vite 8 (Rolldown) minifies JS with its built-in minifier and CSS with
	// lightningcss by default — no explicit build/css config needed.
});
