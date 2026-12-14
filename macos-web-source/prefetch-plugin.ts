import type { HtmlTagDescriptor, Plugin } from 'vite';

export function prefetch(): Plugin {
	let base = '/';
	return {
		name: 'prefetch',
		configResolved(config) {
			base = config.base;
		},

		enforce: 'post',
		apply: 'build',

		transformIndexHtml: (html, ctx) => {
			const tags = Object.keys(ctx.bundle)
				.filter((v) => !v.toString().endsWith('webp'))
				.map(
					(chunkName) =>
						({
							injectTo: 'head',
							tag: 'link',
							attrs: {
								rel: 'prefetch',
								href: `${base}${chunkName.replace(/^\//, '')}`,
							},
						}) as HtmlTagDescriptor,
				);

			return {
				html,
				tags,
			};
		},
	};
}
