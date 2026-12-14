<script lang="ts">
	import archLinuxLogo from '🍎/assets/images/arch-linux.svg?url';
	import AppStoreIcon from './AppStoreIcon.svelte';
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
	type Filter = 'all' | 'live' | 'archived';

	const projects: Project[] = [
		{
			id: 'po-uta',
			name: 'po-uta',
			category: '3D & creative',
			description: 'A mock Three.js website experiment made to be explored.',
			status: 'Live',
			image: '/macos-desktop/projects/po-uta.svg',
			links: [{ label: 'Open', href: 'https://po-uta.vercel.app' }],
		},
		{
			id: 'tmtbl',
			name: 'TMTBL',
			category: 'Productivity',
			description: 'A planner for tasks, school schedules, homework, and progress.',
			status: 'Live',
			image: '/macos-desktop/projects/tmtbl.png',
			links: [
				{ label: 'Open', href: 'https://tmtbl.vercel.app/' },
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
			links: [{ label: 'Source', href: 'https://github.com/kw3z/blackplusRoundcursors' }],
		},
		{
			id: 'hyprland-dotfiles',
			name: 'My Hyprland Dotfiles',
			category: 'Linux',
			description: 'My Hyprland desktop configuration for Arch Linux.',
			status: 'Live',
			image: archLinuxLogo,
			links: [{ label: 'Source', href: 'https://github.com/kw3z/hyprland-dots' }],
		},
		{
			id: 'orbit',
			name: 'Orbit',
			category: 'Anime',
			description: 'An AniList companion concept for finding what to watch next.',
			status: 'Abandoned',
			image: '/macos-desktop/projects/orbit.png',
			links: [{ label: 'Preview', href: 'https://get-orbit.pages.dev' }],
		},
	];

	const featured = projects[0];
	let filter = $state<Filter>('all');
	let search = $state('');
	const normalizedSearch = $derived(search.trim().toLowerCase());
	const visibleProjects = $derived(
		projects.filter((project) => {
			const matchesFilter =
				filter === 'all' || (filter === 'live' ? project.status === 'Live' : project.status === 'Abandoned');
			const matchesSearch =
				!normalizedSearch ||
				`${project.name} ${project.category} ${project.description}`.toLowerCase().includes(normalizedSearch);
			return matchesFilter && matchesSearch;
		}),
	);
	const featuredVisible = $derived(visibleProjects.some((project) => project.id === featured.id));
	const listedProjects = $derived(visibleProjects.filter((project) => project.id !== featured.id));
	const sectionTitle = $derived(
		filter === 'archived' ? 'Archived' : filter === 'live' ? 'Live projects' : 'All projects',
	);
</script>

<div class="store-container">
<section class="store">
	<aside class="sidebar" aria-label="App Store navigation">
		<nav class="sidebar-nav">
			<button class="nav-item" class:active={filter === 'all'} onclick={() => (filter = 'all')}>
				<span class="nav-symbol" aria-hidden="true"><AppStoreIcon name="discover" size={18} /></span>
				<span class="nav-label">Discover</span>
			</button>
			<p class="sidebar-heading">PROJECTS</p>
			<button class="nav-item" class:active={filter === 'live'} onclick={() => (filter = 'live')}>
				<span class="nav-symbol" aria-hidden="true"><AppStoreIcon name="live" size={18} /></span>
				<span class="nav-label">Live projects</span>
			</button>
			<button class="nav-item" class:active={filter === 'archived'} onclick={() => (filter = 'archived')}>
				<span class="nav-symbol" aria-hidden="true"><AppStoreIcon name="archive" size={18} /></span>
				<span class="nav-label">Archived</span>
			</button>
		</nav>
		<div class="sidebar-footer">
			<span class="avatar">Q</span>
			<span><strong>Quesz</strong><small>Project collection</small></span>
		</div>
	</aside>

	<main class="main-content">
		<header class="toolbar">
			<div class="page-title">
				<p class="eyebrow">APP STORE</p>
				<h1>{filter === 'all' ? 'Discover' : sectionTitle}</h1>
			</div>
			<label class="search-field">
				<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
				<input bind:value={search} type="search" placeholder="Search projects" aria-label="Search projects" />
				{#if search}
					<button class="clear-search" onclick={() => (search = '')} aria-label="Clear search">×</button>
				{/if}
			</label>
		</header>

		<div class="scroll-area">
			{#if featuredVisible && filter !== 'archived'}
				<section class="featured" aria-labelledby="featured-heading">
					<div class="featured-copy">
						<p class="eyebrow">FEATURED PROJECT <span>·</span> {featured.category}</p>
						<h2 id="featured-heading">{featured.name}</h2>
						<p class="featured-description">{featured.description}</p>
						<a class="primary-button" href={featured.links[0].href} target="_blank" rel="noreferrer" aria-label="Open featured project" title="Open featured project">
							<AppStoreIcon name="web" size={22} />
						</a>
					</div>
					<div class="featured-art" aria-hidden="true">
						<img src={featured.image} alt="" />
					</div>
				</section>
			{/if}

			<section class="project-section" aria-labelledby="projects-heading">
				<div class="section-heading">
					<div>
						<h2 id="projects-heading">{search ? 'Search results' : sectionTitle}</h2>
						<p>{visibleProjects.length} {visibleProjects.length === 1 ? 'project' : 'projects'}</p>
					</div>
				</div>

				{#if listedProjects.length > 0}
					<div class="project-list">
						{#each listedProjects as project (project.id)}
							<article class="project-row">
								<div class="project-icon" class:has-image={Boolean(project.image)} class:arch-logo={project.id === 'hyprland-dotfiles'}>
									{#if project.image}
										<img src={project.image} alt="" />
									{:else}
										{#if project.id === 'cursor-pack'}
											<AppStoreIcon name="cursor" size={30} />
										{:else}
											<span>{project.mark}</span>
										{/if}
									{/if}
								</div>
								<div class="project-info">
									<h3>{project.name}</h3>
									<p class="category">{project.category}</p>
									<p class="description">{project.description}</p>
								</div>
								<div class="row-actions">
									{#each project.links as link (link.href)}
										<a class="action-link" href={link.href} target="_blank" rel="noreferrer" aria-label={link.label === 'Open' ? 'Open project website' : link.label} title={link.label}>
											{#if link.label === 'Open'}<AppStoreIcon name="web" size={19} />
											{:else if link.label === 'Source'}<AppStoreIcon name="source" size={19} />
											{:else if link.label === 'Preview'}<AppStoreIcon name="download" size={19} />
											{:else}{link.label}{/if}
										</a>
									{/each}
								</div>
							</article>
						{/each}
					</div>
				{:else if !featuredVisible}
					<p class="empty-state">No projects match this search.</p>
				{/if}
			</section>
		</div>
	</main>
</section>
</div>

<style>
	.store-container { width: 100%; height: 100%; min-width: 0; min-height: 0; container: app-store / inline-size; }
	.store {
		--sidebar-width: 11.5rem;
		width: 100%;
		height: 100%;
		min-height: 0;
		display: grid;
		grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
		color: var(--system-color-light-contrast);
		background: var(--system-color-light);
		font-family: var(--system-font-family);
		font-size: 0.8125rem;
		border-radius: inherit;
		overflow: hidden;
		font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
	}

	.sidebar {
		min-height: 0;
		padding: 1.15rem 0.7rem 0.8rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		background: hsla(var(--system-color-dark-hsl), 0.045);
		border-right: 1px solid hsla(var(--system-color-grey-900-hsl), 0.09);
		font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
	}

	.sidebar-nav { display: grid; align-content: start; gap: 0.22rem; padding-top: 0.45rem; }

	.nav-item {
		min-height: 2rem;
		width: 100%;
		padding: 0 0.62rem;
		display: grid;
		grid-template-columns: 1.2rem minmax(0, 1fr);
		align-items: center;
		gap: 0.55rem;
		border-radius: 0.42rem;
		color: inherit;
		font: 500 0.78rem Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
		text-align: left;
		cursor: var(--system-cursor-pointer), pointer;
		transition: background-color 130ms ease, color 130ms ease;
	}

	.nav-item:hover { background: hsla(var(--system-color-grey-900-hsl), 0.07); }
	.nav-item.active { background: var(--system-color-primary); color: var(--system-color-primary-contrast); }
	.nav-symbol { width: 1.2rem; height: 1.2rem; display: grid; place-items: center; opacity: 0.78; }
	.nav-symbol :global(svg) { display: block; width: 18px; height: 18px; }
	.nav-label { min-width: 0; }
	.nav-item:first-child { margin-top: 0.65rem; margin-bottom: 0.45rem; }

	.sidebar-heading {
		margin: 1.2rem 0 0.28rem;
		padding: 0 0.62rem;
		font-size: 0.61rem;
		font-weight: 600;
		letter-spacing: 0.055em;
		opacity: 0.48;
	}

	.sidebar-footer {
		padding: 0.65rem 0.25rem 0.1rem;
		display: flex;
		align-items: center;
		gap: 0.55rem;
		border-top: 1px solid hsla(var(--system-color-grey-900-hsl), 0.1);
	}

	.avatar {
		width: 1.8rem;
		height: 1.8rem;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--system-color-primary);
		color: var(--system-color-primary-contrast);
		font-size: 0.78rem;
		font-weight: 600;
	}

	.sidebar-footer strong,
	.sidebar-footer small { display: block; }
	.sidebar-footer strong { font-size: 0.72rem; font-weight: 600; }
	.sidebar-footer small { margin-top: 0.12rem; font-size: 0.62rem; opacity: 0.58; }

	.main-content {
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}

	.toolbar {
		min-height: 4.1rem;
		padding: 0.72rem 1.2rem 0.68rem 1.4rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		border-bottom: 1px solid hsla(var(--system-color-grey-900-hsl), 0.09);
	}

	.eyebrow {
		margin: 0 0 0.22rem;
		font-size: 0.6rem;
		font-weight: 600;
		letter-spacing: 0.055em;
		opacity: 0.53;
	}

	.page-title h1 {
		margin: 0;
		font-size: 1.42rem;
		font-weight: 650;
		letter-spacing: -0.035em;
		line-height: 1.15;
	}

	.search-field {
		width: min(13.5rem, 42%);
		height: 1.85rem;
		padding: 0 0.52rem;
		display: flex;
		align-items: center;
		gap: 0.4rem;
		border: 1px solid hsla(var(--system-color-grey-900-hsl), 0.11);
		border-radius: 0.48rem;
		background: hsla(var(--system-color-dark-hsl), 0.055);
		color: inherit;
	}

	.search-field:focus-within {
		border-color: hsla(var(--system-color-primary-hsl), 0.5);
		box-shadow: var(--system-focus-outline);
	}

	.search-field > svg { width: 0.88rem; height: 0.88rem; flex: 0 0 auto; fill: none; stroke: currentColor; stroke-width: 1.5; opacity: 0.5; }
	.search-field input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: inherit; font: 400 0.72rem Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
	.search-field input::placeholder { color: inherit; opacity: 0.45; }
	.search-field input:focus-visible { box-shadow: none; }

	.clear-search {
		width: 1rem;
		height: 1rem;
		flex: 0 0 auto;
		border-radius: 50%;
		background: hsla(var(--system-color-grey-900-hsl), 0.22);
		color: var(--system-color-light);
		font: 500 0.84rem Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
		line-height: 1;
		cursor: var(--system-cursor-pointer), pointer;
	}

	.scroll-area {
		min-height: 0;
		overflow-y: auto;
		padding: 1.05rem 1.3rem 1.35rem;
		scrollbar-width: thin;
		scrollbar-color: hsla(var(--system-color-grey-900-hsl), 0.22) transparent;
	}

	.featured {
		min-height: 10.4rem;
		padding: 1.05rem 1.2rem;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.25rem;
		border-radius: 0.85rem;
		background:
			radial-gradient(ellipse at 86% 30%, hsla(var(--system-color-primary-hsl), 0.25), transparent 39%),
			linear-gradient(115deg, hsla(var(--system-color-primary-hsl), 0.1), hsla(var(--system-color-dark-hsl), 0.04));
		overflow: hidden;
	}

	.featured-copy { max-width: 26rem; position: relative; z-index: 1; }
	.featured .eyebrow span { padding: 0 0.12rem; }
	.featured h2 { margin: 0.35rem 0 0.25rem; font-size: 1.82rem; font-weight: 650; letter-spacing: -0.045em; }
	.featured-description { max-width: 24rem; margin: 0; font-size: 0.79rem; line-height: 1.45; opacity: 0.7; }

	.featured-art {
		width: 6.6rem;
		height: 6.6rem;
		margin-right: 0.45rem;
		flex: 0 0 auto;
		display: grid;
		place-items: center;
		border: 1px solid hsla(0, 0%, 100%, 0.13);
		border-radius: 1.45rem;
		background: linear-gradient(145deg, hsla(var(--system-color-primary-hsl), 0.62), hsla(var(--system-color-primary-hsl), 0.24));
		box-shadow: 0 0.7rem 1.5rem hsla(0, 0%, 0%, 0.18);
		transform: rotate(4deg);
		overflow: hidden;
	}

	.featured-art img { width: 64%; height: 64%; object-fit: contain; filter: drop-shadow(0 0.25rem 0.45rem hsla(0, 0%, 0%, 0.16)); }

	.primary-button {
		width: 2.65rem;
		height: 2.65rem;
		margin-top: 0.75rem;
		padding: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: 1px solid hsla(var(--system-color-primary-hsl), 0.18);
		border-radius: 999px;
		background: var(--system-color-primary);
		color: var(--system-color-primary-contrast);
		font: 600 0.7rem Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
		text-decoration: none;
		cursor: var(--system-cursor-pointer), pointer;
		transition: filter 120ms ease, transform 120ms ease;
	}

	.primary-button:hover { filter: brightness(1.08); transform: translateY(-1px); }

	.project-section { margin-top: 1.18rem; }
	.section-heading { margin: 0 0 0.35rem; display: flex; align-items: end; justify-content: space-between; }
	.section-heading h2 { margin: 0; font-size: 1.07rem; font-weight: 650; letter-spacing: -0.02em; }
	.section-heading p { margin: 0.16rem 0 0; font-size: 0.68rem; opacity: 0.52; }

	.project-list { display: grid; }

	.project-row {
		min-height: 5.35rem;
		padding: 0.7rem 0.1rem;
		display: grid;
		grid-template-columns: 3.25rem minmax(0, 1fr) auto;
		align-items: center;
		gap: 0.82rem;
		border-bottom: 1px solid hsla(var(--system-color-grey-900-hsl), 0.1);
	}

	.project-icon {
		width: 3rem;
		height: 3rem;
		display: grid;
		place-items: center;
		border: 1px solid hsla(var(--system-color-grey-900-hsl), 0.1);
		border-radius: 0.72rem;
		background: linear-gradient(145deg, var(--system-color-primary), hsla(var(--system-color-primary-hsl), 0.72));
		color: var(--system-color-primary-contrast);
		font-size: 1.18rem;
		font-weight: 600;
		box-shadow: 0 0.16rem 0.4rem hsla(0, 0%, 0%, 0.14);
		overflow: hidden;
	}

	.project-icon.has-image { background: var(--system-color-light); }
	.project-icon img { width: 100%; height: 100%; object-fit: cover; }
	.project-icon.arch-logo img { object-fit: contain; padding: 0.28rem; }

	.project-info { min-width: 0; }
	.project-info h3 { margin: 0; font-size: 0.84rem; font-weight: 600; letter-spacing: -0.01em; }
	.category { margin: 0.1rem 0 0; font-size: 0.66rem; opacity: 0.58; }
	.description { margin: 0.2rem 0 0; font-size: 0.68rem; line-height: 1.35; opacity: 0.68; }

	.row-actions { display: flex; align-items: center; justify-content: end; flex-wrap: wrap; gap: 0.35rem; }

	.action-link {
		width: 2rem;
		height: 2rem;
		padding: 0;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border: 1px solid hsla(var(--system-color-primary-hsl), 0.16);
		border-radius: 999px;
		background: hsla(var(--system-color-primary-hsl), 0.1);
		color: var(--system-color-primary);
		font: 600 0.66rem Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
		text-decoration: none;
		white-space: nowrap;
		cursor: var(--system-cursor-pointer), pointer;
		transition: background-color 120ms ease, transform 120ms ease;
	}

	.action-link:hover { background: hsla(var(--system-color-primary-hsl), 0.18); transform: translateY(-1px); }

	.empty-state { margin: 1rem 0; padding: 1.1rem; border-radius: 0.65rem; background: hsla(var(--system-color-dark-hsl), 0.04); text-align: center; opacity: 0.64; }

	@container app-store (max-width: 740px) {
		.store { --sidebar-width: 9.2rem; }
		.sidebar { padding-inline: 0.45rem; }
		.toolbar { padding-inline: 0.85rem; }
		.scroll-area { padding: 0.85rem; }
		.project-row { grid-template-columns: 2.8rem minmax(0, 1fr); gap: 0.65rem; }
		.project-icon { width: 2.6rem; height: 2.6rem; }
		.row-actions { grid-column: 2; justify-content: end; }
	}

	@container app-store (max-width: 520px) {
		.store { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); }
		.sidebar { padding: 0.4rem 0.5rem; border-right: 0; border-bottom: 1px solid hsla(var(--system-color-grey-900-hsl), 0.09); }
		.sidebar-nav { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.25rem; padding-top: 0.55rem; }
		.sidebar-heading, .sidebar-footer { display: none; }
		.nav-item { padding-inline: 0.25rem; font-size: 0.67rem; }
		.nav-item:first-child { margin: 0; }
		.featured { min-height: 8.8rem; padding: 0.85rem; }
		.featured-art { width: 4.4rem; height: 4.4rem; border-radius: 1rem; }
		.featured h2 { font-size: 1.4rem; }
		.description { max-width: 100%; }
	}

	@media (prefers-reduced-motion: reduce) {
		*, *::before, *::after { transition-duration: 0.01ms !important; }
	}
</style>
