import type { Theme } from '🍎/state/preferences.svelte.ts';

export type Wallpaper = {
	name: string;
	type: 'standalone' | 'automatic' | 'dynamic';
	thumbnail: string;
	image?: string;
	timestamps?: {
		wallpaper?: Record<number, string>;
		theme?: Record<number, Theme['scheme']>;
	};
};

const optimized_wallpapers = import.meta.glob('../../assets/wallpapers/*.{webp,jpg,png}', {
	eager: true,
	query: { w: 3000, quality: 98, format: 'webp' },
}) as Record<string, any>;

const wallpaper_thumbnails = import.meta.glob('../../assets/wallpapers/*.{webp,jpg,png}', {
	eager: true,
	query: { w: 800, format: 'webp' },
}) as Record<string, any>;

const create_wallpapers_config = <TConfig extends Record<string, Wallpaper>>(
	wallpaper_config: TConfig,
): TConfig => {
	const findAsset = (files: Record<string, any>, name: string) => {
		const match = Object.entries(files).find(([path]) =>
			path.endsWith(`/${name}.png`) || path.endsWith(`/${name}.jpg`) || path.endsWith(`/${name}.webp`),
		) as [string, { default: string }] | undefined;
		if (!match) throw new Error(`Missing wallpaper asset: ${name}`);
		return match[1].default;
	};

	for (const config of Object.values(wallpaper_config)) {
		const thumbnail_name = config.thumbnail;
		config.thumbnail = findAsset(wallpaper_thumbnails, thumbnail_name);
		config.image = findAsset(optimized_wallpapers, thumbnail_name);
		if (config.type !== 'standalone') {
			for (const [time, wallpaper] of Object.entries(config.timestamps?.wallpaper ?? {})) {
				config.timestamps!.wallpaper![Number(time)] = findAsset(optimized_wallpapers, wallpaper);
			}
		}
	}
	return wallpaper_config;
};

export const wallpapers_config = create_wallpapers_config({
	ventura: {
		name: 'Ventura',
		type: 'dynamic',
		thumbnail: 'ventura-2',
		timestamps: {
			wallpaper: { 7: 'ventura-5', 9: 'ventura-2', 12: 'ventura-3', 17: 'ventura-4', 18: 'ventura-5', 19: 'ventura-1' },
			theme: { 7: 'light', 19: 'dark' },
		},
	},
	monterey: {
		name: 'Monterey',
		type: 'dynamic',
		thumbnail: 'monterey-2',
		timestamps: {
			wallpaper: { 7: 'monterey-2', 9: 'monterey-3', 11: 'monterey-4', 13: 'monterey-5', 15: 'monterey-6', 16: 'monterey-7', 17: 'monterey-8', 18: 'monterey-1' },
			theme: { 7: 'light', 18: 'dark' },
		},
	},
	'big-sur': {
		name: 'Big Sur',
		type: 'dynamic',
		thumbnail: 'big-sur-4',
		timestamps: {
			wallpaper: { 7: 'big-sur-2', 9: 'big-sur-3', 11: 'big-sur-4', 13: 'big-sur-5', 15: 'big-sur-6', 16: 'big-sur-7', 17: 'big-sur-8', 18: 'big-sur-1' },
			theme: { 7: 'light', 18: 'dark' },
		},
	},
	'big-sur-graphic': {
		name: 'Big Sur Graphic',
		type: 'dynamic',
		thumbnail: 'big-sur-graphic-2',
		timestamps: { wallpaper: { 7: 'big-sur-graphic-2', 18: 'big-sur-graphic-1' }, theme: { 7: 'light', 18: 'dark' } },
	},
	mojave: {
		name: 'Mojave',
		type: 'dynamic',
		thumbnail: 'mojave-2',
		timestamps: { wallpaper: { 7: 'mojave-2', 18: 'mojave-1' }, theme: { 7: 'light', 18: 'dark' } },
	},
	iridescence: {
		name: 'Iridescence',
		type: 'dynamic',
		thumbnail: 'iridescence-2',
		timestamps: { wallpaper: { 7: 'iridescence-2', 18: 'iridescence-1' }, theme: { 7: 'light', 18: 'dark' } },
	},
	archlinux: { name: 'Arch Linux', type: 'standalone', thumbnail: 'archlinux' },
	'cartoon-castle': { name: 'Cartoon Castle', type: 'standalone', thumbnail: 'cartoon-castle' },
	cat_leaves: { name: 'Cat Leaves', type: 'standalone', thumbnail: 'cat_leaves' },
	cat_pacman: { name: 'Cat Pacman', type: 'standalone', thumbnail: 'cat_pacman' },
	'dandadan-turbo-granny-hairdryer': {
		name: 'Turbo Granny',
		type: 'standalone',
		thumbnail: 'dandadan-turbo-granny-hairdryer',
	},
	droplets: { name: 'Droplets', type: 'standalone', thumbnail: 'droplets' },
	'flying-comets-clouds': {
		name: 'Flying Comets and Clouds',
		type: 'standalone',
		thumbnail: 'flying-comets-clouds',
	},
	'genshin-landscape': { name: 'Genshin Landscape', type: 'standalone', thumbnail: 'genshin-landscape' },
	ign_chineseIG: { name: 'Chinese Ink', type: 'standalone', thumbnail: 'ign_chineseIG' },
	ign_yourName: { name: 'Your Name', type: 'standalone', thumbnail: 'ign_yourName' },
	'link-click-1': { name: 'Link Click', type: 'standalone', thumbnail: 'link-click-1' },
	'my-neighbor-totoro-sunflowers': {
		name: 'Totoro Sunflowers',
		type: 'standalone',
		thumbnail: 'my-neighbor-totoro-sunflowers',
	},
	'okarun-chibi': { name: 'Okarun Chibi', type: 'standalone', thumbnail: 'okarun-chibi' },
	paint: { name: 'Paint', type: 'standalone', thumbnail: 'paint' },
	'street-4': { name: 'Street 4', type: 'standalone', thumbnail: 'street-4' },
	sushi: { name: 'Sushi', type: 'standalone', thumbnail: 'sushi' },
	'swirly-painting': { name: 'Swirly Painting', type: 'standalone', thumbnail: 'swirly-painting' },
	'touhou-lake': { name: 'Touhou Lake', type: 'standalone', thumbnail: 'touhou-lake' },
	tree: { name: 'Tree', type: 'standalone', thumbnail: 'tree' },
	waves: { name: 'Waves', type: 'standalone', thumbnail: 'waves' },
});

export type WallpaperID = keyof typeof wallpapers_config;
