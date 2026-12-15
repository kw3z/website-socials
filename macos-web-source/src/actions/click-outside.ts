/** Dispatch event on click outside of node */
export function click_outside(node: HTMLElement, callback: () => void) {
	const handleClick = (e: MouseEvent) => {
		if (!e.composedPath().includes(node)) callback();
	};

	document.addEventListener('click', handleClick, true);

	return {
		destroy() {
			document.removeEventListener('click', handleClick, true);
		},
	};
}
