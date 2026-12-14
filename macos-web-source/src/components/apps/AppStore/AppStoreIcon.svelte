<script lang="ts">
	export let name: 'web' | 'source' | 'discover' | 'live' | 'archive' | 'cursor' | 'download';
	export let size = 24;
</script>

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
	{#if name === 'web'}
		<path d="M10 7H6.5A2.5 2.5 0 0 0 4 9.5V17.5A2.5 2.5 0 0 0 6.5 20H14.5A2.5 2.5 0 0 0 17 17.5V14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
		<path d="M11 13L20 4M14.343 4H20V9.657" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
	{:else if name === 'source'}
		<path d="M7.5 7L3 12L7.5 17M13 4L11 20M16.5 7L21 12L16.5 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
	{:else if name === 'discover'}
		<path d="M4 10A6 6 0 1 1 16 10A6 6 0 1 1 4 10Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
		<path d="M14.243 14.243L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
	{:else if name === 'live'}
		<path d="M3 12H7L9.5 4L14.5 20L17 12H21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
	{:else if name === 'archive'}
		<path d="M5 12H19V15.5C19 17.357 19 18.536 18.268 19.268C17.536 20 16.357 20 14.5 20H9.5C7.643 20 6.464 20 5.732 19.268C5 18.536 5 17.357 5 15.5Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
		<path d="M4 6C4 5.321 4 4.732 4.366 4.366C4.732 4 5.321 4 6 4H18C18.679 4 19.268 4 19.634 4.366C20 4.732 20 5.321 20 6V6C20 6.679 20 7.268 19.634 7.634C19.268 8 18.679 8 18 8H6C5.321 8 4.732 8 4.366 7.634C4 7.268 4 6.679 4 6Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
		<path d="M10 14H14" stroke="var(--system-color-light)" stroke-width="2" stroke-linecap="round" />
	{:else if name === 'download'}
		<path d="M4 14.25V17.25A2.75 2.75 0 0 0 6.75 20H17.25A2.75 2.75 0 0 0 20 17.25V14.25" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
		<path d="M12 4V15.6M7 10.6L12 15.6L17 10.6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
	{:else}
		<path d="M5.366 7.94C4.658 6.169 4.334 5.36 4.847 4.847C5.36 4.334 6.169 4.658 7.94 5.366L17.23 9.082C19.634 10.043 20.566 10.417 20.506 11.221C20.446 12.025 19.468 12.255 16.948 12.848L14.063 13.527C13.883 13.569 13.759 13.598 13.679 13.679C13.598 13.759 13.569 13.883 13.527 14.063L12.848 16.948C12.255 19.468 12.025 20.446 11.221 20.506C10.417 20.566 10.043 19.634 9.082 17.23Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
	{/if}
</svg>
