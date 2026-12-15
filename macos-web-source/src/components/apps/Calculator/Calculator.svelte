<script lang="ts">
	import Plus from '~icons/ic/outline-plus';
	import Equal from '~icons/ic/round-equals';
	import Minus from '~icons/ic/round-minus';
	import PlusMinus from '~icons/majesticons/plus-minus-2';
	import Division from '~icons/ph/divide-bold';
	import Multiply from '~icons/uil/multiply';

	let display = $state('0');
	let storedValue: number | null = null;
	let pendingOperation: string | null = null;
	let shouldStartNewEntry = true;
	let hasError = false;

	function formatNumber(value: number): string {
		if (!Number.isFinite(value)) {
			hasError = true;
			return 'Error';
		}
		const rounded = Number.parseFloat(value.toPrecision(11));
		return String(rounded);
	}

	function input(value: string) {
		if (hasError) clear();
		if (shouldStartNewEntry) {
			display = value === '.' ? '0.' : value;
			shouldStartNewEntry = false;
			return;
		}
		if (value === '.' && display.includes('.')) return;
		if (display === '0' && value !== '.') display = value;
		else if (display.length < 14) display += value;
	}

	function calculate(left: number, right: number, operation: string): number {
		switch (operation) {
			case '+': return left + right;
			case '−': return left - right;
			case '×': return left * right;
			case '÷': return right === 0 ? Number.NaN : left / right;
			default: return right;
		}
	}

	function chooseOperation(operation: string) {
		if (hasError) clear();
		const value = Number(display);
		if (pendingOperation && storedValue !== null && !shouldStartNewEntry) {
			display = formatNumber(calculate(storedValue, value, pendingOperation));
			storedValue = Number(display);
		} else {
			storedValue = value;
		}
		pendingOperation = operation;
		shouldStartNewEntry = true;
	}

	function equals() {
		if (pendingOperation === null || storedValue === null) return;
		display = formatNumber(calculate(storedValue, Number(display), pendingOperation));
		storedValue = null;
		pendingOperation = null;
		shouldStartNewEntry = true;
	}

	function clear() {
		display = '0';
		storedValue = null;
		pendingOperation = null;
		shouldStartNewEntry = true;
		hasError = false;
	}

	function toggleSign() {
		if (hasError) return clear();
		display = formatNumber(-Number(display));
	}

	function percent() {
		if (hasError) return clear();
		display = formatNumber(Number(display) / 100);
	}
</script>

<section class="container">
	<header class="app-window-drag-handle"></header>

	<section class="show-area" aria-live="polite">{display}</section>

	<section class="buttons-container">
		<button class="top-row-button" onclick={clear}> AC </button>
		<button class="top-row-button" onclick={toggleSign} aria-label="Change sign">
			<PlusMinus />
		</button>
		<button class="top-row-button" onclick={percent}> % </button>
		<button class="operation-button" onclick={() => chooseOperation('÷')} aria-label="Divide">
			<Division />
		</button>
		<button class="number-button" onclick={() => input('7')}> 7 </button>
		<button class="number-button" onclick={() => input('8')}> 8 </button>
		<button class="number-button" onclick={() => input('9')}> 9 </button>
		<button class="operation-button" onclick={() => chooseOperation('×')} aria-label="Multiply">
			<Multiply />
		</button>
		<button class="number-button" onclick={() => input('4')}> 4 </button>
		<button class="number-button" onclick={() => input('5')}> 5 </button>
		<button class="number-button" onclick={() => input('6')}> 6 </button>
		<button class="operation-button" onclick={() => chooseOperation('−')} aria-label="Subtract">
			<Minus />
		</button>
		<button class="number-button" onclick={() => input('1')}> 1 </button>
		<button class="number-button" onclick={() => input('2')}> 2 </button>
		<button class="number-button" onclick={() => input('3')}> 3 </button>
		<button class="operation-button" onclick={() => chooseOperation('+')} aria-label="Add"> <Plus /> </button>
		<button class="number-button curved-bottom-left-button" style:grid-column="1 / span 2" onclick={() => input('0')}>
			0
		</button>
		<button class="number-button" onclick={() => input('.')}> . </button>
		<button class="operation-button curved-bottom-right-button" onclick={equals} aria-label="Equals"> <Equal /> </button>
	</section>
</section>

<style>
	header {
		padding: 1rem;
	}

	.container {
		height: 100%;
		width: 100%;

		background-color: hsla(240, 5%, 12%, 0.7);
		backdrop-filter: blur(15px);

		border-radius: inherit;

		display: grid;
		grid-template-rows: auto auto 1fr;

		font-family: var(--system-font-family) !important;
	}

	.buttons-container {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		grid-template-rows: repeat(5, 1fr);
		gap: 1px;

		margin: 1.5px;

		& > button {
			font-size: 1.414rem;
			font-weight: 400 !important;
			color: white;
			fill: white;
		}

		:global(svg) {
			font-size: 1.2rem;
		}
	}

	.top-row-button {
		background-color: hsla(240, 5%, 12%, 0.2);
	}

	.number-button {
		background-color: hsla(240, 5%, 80%, 0.25);
	}

	.operation-button {
		background-color: hsl(37deg 98% 51%);
	}

	.curved-bottom-left-button {
		border-radius: 0 0 0 0.7rem;
	}

	.curved-bottom-right-button {
		border-radius: 0 0 0.7rem 0;
	}

	.show-area {
		font-size: 3rem;
		color: white;
		text-align: end;
		font-weight: 200;

		overflow: auto;

		padding: 0.5rem 1rem;
	}

	:global(.tl-container.calculator) {
		top: 0.7rem;
		left: 0.7rem;
	}
</style>
