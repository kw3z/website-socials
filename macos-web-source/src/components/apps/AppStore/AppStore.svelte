<script lang="ts">
	type ProjectLink = { label: string; href: string };
	type Project = {
		id: string;
		name: string;
		category: string;
		description: string;
		status: 'Live' | 'Abandoned';
		image?: string;
		mark?: string;
		links: ProjectLink[];
	};

	const projects: Project[] = [
		{
			id: 'po-uta',
			name: 'po-uta',
			category: '3D & creative',
			description: 'A mock Three.js website experiment made to be explored.',
			status: 'Live',
			image: '/macos-desktop/projects/po-uta.svg',
			links: [{ label: 'Open project', href: 'https://po-uta.vercel.app' }],
		},
		{
			id: 'tmtbl',
			name: 'TMTBL',
			category: 'Productivity',
			description: 'A planner for tasks, school schedules, homework, and progress.',
			status: 'Live',
			image: '/macos-desktop/projects/tmtbl.png',
			links: [
				{ label: 'Live build', href: 'https://tmtbl.vercel.app/' },
				{ label: 'Source', href: 'https://github.com/kw3z/TMTBL' },
			],
		},
		{
			id: 'cursor-pack',
			name: 'My Cursor Pack',
			category: 'Customization',
			description: 'A black cursor set with rounded shapes.',
			status: 'Live',
			mark: '↖',
			links: [{ label: 'View on GitHub', href: 'https://github.com/kw3z/blackplusRoundcursors' }],
		},
		{
			id: 'hyprland-dotfiles',
			name: 'My Hyprland Dotfiles',
			category: 'Linux',
			description: 'My Hyprland desktop configuration for Arch Linux.',
			status: 'Live',
			mark: '>_',
			links: [{ label: 'View on GitHub', href: 'https://github.com/kw3z/hyprland-dots' }],
		},
		{
			id: 'orbit',
			name: 'Orbit',
			category: 'Anime',
			description: 'An AniList companion concept for finding what to watch next.',
			status: 'Abandoned',
			image: '/macos-desktop/projects/orbit.png',
			links: [{ label: 'Open archive', href: 'https://get-orbit.pages.dev' }],
		},
	];

	const featured = projects[0];
	const otherProjects = projects.slice(1);
</script>

<section class="store">
	<header class="store-header app-window-drag-handle">
		<div>
			<p class="eyebrow">MADE BY QUESZ</p>
			<h1>Projects</h1>
		</div>
		<span class="project-count">{projects.length} projects</span>
	</header>

	<main class="store-content">
		<section class="featured" aria-labelledby="featured-heading">
			<div class="featured-copy">
				<p class="eyebrow">FEATURED PROJECT</p>
				<h2 id="featured-heading">{featured.name}</h2>
				<p>{featured.description}</p>
				<a class="primary-link" href={featured.links[0].href} target="_blank" rel="noreferrer">
					Open project <span aria-hidden="true">↗</span>
				</a>
			</div>
			<div class="featured-art" aria-hidden="true">
				<img src={featured.image} alt="" />
			</div>
		</section>

		<div class="section-heading">
			<div>
				<p class="eyebrow">THE COLLECTION</p>
				<h2>All projects</h2>
			</div>
			<span>{otherProjects.length} more</span>
		</div>

		<section class="project-grid" aria-label="All other projects">
			{#each otherProjects as project (project.id)}
				<article class="project-card">
					<div class="card-topline">
						<div class="project-icon" class:has-image={Boolean(project.image)}>
							{#if project.image}
								<img src={project.image} alt="" />
							{:else}
								<span>{project.mark}</span>
							{/if}
						</div>
						<span class="status" class:abandoned={project.status === 'Abandoned'}>
							{project.status}
						</span>
					</div>
					<p class="category">{project.category}</p>
					<h3>{project.name}</h3>
					<p class="description">{project.description}</p>
					<div class="card-links">
						{#each project.links as link (link.href)}
							<a href={link.href} target="_blank" rel="noreferrer">
								{link.label}<span aria-hidden="true">↗</span>
							</a>
						{/each}
					</div>
				</article>
			{/each}
		</section>
	</main>
</section>

<style>
	.store {
		height: 100%;
		min-height: 0;
		display: flex;
		flex-direction: column;
		color: var(--system-color-light-contrast);
		background: var(--system-color-light);
		font-family: var(--system-font-family);
		font-size: 0.875rem;
		border-radius: inherit;
		overflow: hidden;
	}

	.store-header {
		flex: 0 0 auto;
		min-height: 4.5rem;
		padding: 0.9rem 1.25rem 0.75rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1px solid hsla(var(--system-color-grey-900-hsl), 0.1);
	}

	.eyebrow {
		margin: 0 0 0.25rem;
		font-size: 0.66rem;
		font-weight: 600;
		letter-spacing: 0.075em;
		opacity: 0.56;
	}

	.store-header h1,
	.section-heading h2 {
		margin: 0;
		font-size: 1.2rem;
		font-weight: 600;
		letter-spacing: -0.025em;
	}

	.project-count,
	.section-heading > span {
		padding: 0.35rem 0.65rem;
		border-radius: 999px;
		background: hsla(var(--system-color-grey-900-hsl), 0.07);
		font-size: 0.72rem;
		opacity: 0.72;
	}

	.store-content {
		min-height: 0;
		overflow-y: auto;
		padding: 1rem 1.2rem 1.5rem;
		scrollbar-width: thin;
		scrollbar-color: hsla(var(--system-color-grey-900-hsl), 0.25) transparent;
	}

	.featured {
		min-height: 10.5rem;
		padding: 1.25rem 1.35rem;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		border: 1px solid hsla(var(--system-color-grey-900-hsl), 0.1);
		border-radius: 1rem;
		background:
			radial-gradient(ellipse at 82% 48%, hsla(173, 68%, 55%, 0.2), transparent 40%),
			hsla(var(--system-color-grey-900-hsl), 0.035);
		overflow: hidden;
	}

	.featured-copy {
		max-width: 29rem;
		position: relative;
		z-index: 1;
	}

	.featured h2 {
		margin: 0.2rem 0 0.35rem;
		font-size: clamp(1.45rem, 3vw, 1.8rem);
		font-weight: 600;
		letter-spacing: -0.035em;
	}

	.featured-copy > p:not(.eyebrow) {
		max-width: 28rem;
		margin: 0;
		font-size: 0.84rem;
		line-height: 1.5;
		opacity: 0.72;
	}

	.primary-link {
		width: fit-content;
		margin-top: 0.9rem;
		padding: 0.5rem 0.78rem;
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		border: 1px solid hsla(var(--system-color-primary-hsl), 0.2);
		border-radius: 0.45rem;
		background: var(--system-color-primary);
		color: var(--system-color-primary-contrast);
		font-family: var(--system-font-family);
		font-size: 0.75rem;
		font-weight: 500;
		text-decoration: none;
		cursor: var(--system-cursor-pointer), pointer;
		transition: background-color 140ms ease, transform 140ms ease;
	}

	.primary-link:hover {
		transform: translateY(-1px);
		background: hsla(var(--system-color-primary-hsl), 0.86);
	}

	.featured-art {
		width: 8.5rem;
		height: 8.5rem;
		flex: 0 0 auto;
		border-radius: 1.7rem;
		background: hsla(174, 65%, 55%, 0.12);
		box-shadow: 0 0.8rem 2rem hsla(0, 0%, 0%, 0.17);
		overflow: hidden;
		transform: rotate(5deg);
	}

	.featured-art img { width: 100%; height: 100%; object-fit: cover; }

	.section-heading {
		margin: 1.35rem 0 0.75rem;
		display: flex;
		align-items: end;
		justify-content: space-between;
	}

	.section-heading h2 { font-size: 1rem; }
	.section-heading > span { padding: 0; background: none; }

	.project-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.75rem;
	}

	.project-card {
		min-width: 0;
		padding: 0.9rem;
		border: 1px solid hsla(var(--system-color-grey-900-hsl), 0.11);
		border-radius: 0.9rem;
		background: hsla(var(--system-color-grey-900-hsl), 0.025);
		transition: transform 150ms ease, background 150ms ease, border-color 150ms ease;
	}

	.project-card:hover {
		transform: translateY(-2px);
		background: hsla(var(--system-color-grey-900-hsl), 0.055);
		border-color: hsla(var(--system-color-grey-900-hsl), 0.2);
	}

	.card-topline { display: flex; justify-content: space-between; align-items: start; }

	.project-icon {
		width: 2.8rem;
		height: 2.8rem;
		display: grid;
		place-items: center;
		border-radius: 0.8rem;
		background: linear-gradient(145deg, #70d7cf, #168d84);
		color: white;
		font-size: 1.25rem;
		font-weight: 600;
		box-shadow: inset 0 1px 0 hsla(0, 0%, 100%, 0.35);
	}

	.project-icon.has-image { background: white; overflow: hidden; }
	.project-icon img { width: 100%; height: 100%; object-fit: cover; }

	.status {
		padding: 0.24rem 0.48rem;
		border-radius: 999px;
		background: hsla(145, 55%, 45%, 0.14);
		color: #23804b;
		font-size: 0.62rem;
		font-weight: 500;
	}

	.status.abandoned { background: hsla(30, 75%, 50%, 0.14); color: #a45b23; }

	.category {
		margin: 0.75rem 0 0.2rem;
		font-size: 0.66rem;
		font-weight: 500;
		opacity: 0.55;
	}

	.project-card h3 { margin: 0; font-size: 0.94rem; font-weight: 600; letter-spacing: -0.02em; }

	.description {
		min-height: 2.5rem;
		margin: 0.35rem 0 0.65rem;
		font-size: 0.72rem;
		line-height: 1.45;
		opacity: 0.7;
	}

	.card-links { display: flex; flex-wrap: wrap; gap: 0.4rem; }

	.card-links a {
		min-height: 1.8rem;
		padding: 0.3rem 0.55rem;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		border: 1px solid hsla(var(--system-color-grey-900-hsl), 0.1);
		border-radius: 0.42rem;
		background: hsla(var(--system-color-dark-hsl), 0.06);
		color: inherit;
		font-family: var(--system-font-family);
		font-size: 0.65rem;
		font-weight: 500;
		text-decoration: none;
		cursor: var(--system-cursor-pointer), pointer;
		transition: color 140ms ease, background-color 140ms ease, border-color 140ms ease;
	}

	.card-links a:hover {
		border-color: hsla(var(--system-color-primary-hsl), 0.3);
		background: hsla(var(--system-color-primary-hsl), 0.1);
		color: var(--system-color-primary);
	}

	@media (max-width: 620px) {
		.store-content { padding: 0.75rem; }
		.featured { min-height: 9.5rem; padding: 1rem; }
		.featured-art { width: 5.3rem; height: 5.3rem; border-radius: 1.1rem; }
		.project-grid { grid-template-columns: 1fr; }
	}

	@media (prefers-reduced-motion: reduce) {
		*, *::before, *::after { transition-duration: 0.01ms !important; }
	}
</style>
