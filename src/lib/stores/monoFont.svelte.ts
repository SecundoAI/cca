export type MonoFontId =
	| 'space-mono'
	| 'inter'
	| 'geist-mono'
	| 'ibm-plex-mono'
	| 'jetbrains-mono'
	| 'decima-pro';

type MonoFontOption = {
	id: MonoFontId;
	label: string;
	family: string;
};

const STORAGE_KEY = 'cca-mono-font';
const DEFAULT_MONO_FONT: MonoFontId = 'jetbrains-mono';

const options: MonoFontOption[] = [
	{
		id: 'space-mono',
		label: 'Space Mono',
		family: "'Space Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
	},
	{
		id: 'inter',
		label: 'Inter',
		family:
			"'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
	},
	{
		id: 'geist-mono',
		label: 'Geist Mono',
		family: "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
	},
	{
		id: 'ibm-plex-mono',
		label: 'IBM Plex Mono',
		family: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
	},
	{
		id: 'jetbrains-mono',
		label: 'JetBrains Mono',
		family: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
	},
	{
		id: 'decima-pro',
		label: 'Decima Pro',
		family: "'Decima Mono Pro', ui-monospace, SFMono-Regular, Menlo, monospace"
	}
];

function isMonoFontId(value: string): value is MonoFontId {
	return options.some((option) => option.id === value);
}

function createMonoFontStore() {
	let current = $state<MonoFontId>(readFromStorage());

	const selected = $derived(
		options.find((option) => option.id === current) ??
			options.find((option) => option.id === DEFAULT_MONO_FONT) ??
			options[0]
	);

	function readFromStorage(): MonoFontId {
		if (typeof window === 'undefined') return DEFAULT_MONO_FONT;
		const stored = localStorage.getItem(STORAGE_KEY);
		if (stored && isMonoFontId(stored)) {
			return stored;
		}
		return DEFAULT_MONO_FONT;
	}

	function persist(value: MonoFontId) {
		if (typeof window !== 'undefined') {
			localStorage.setItem(STORAGE_KEY, value);
		}
	}

	return {
		get current() {
			return current;
		},
		get selected() {
			return selected;
		},
		get options() {
			return options;
		},
		switchTo(value: string) {
			if (!isMonoFontId(value)) return;
			current = value;
			persist(current);
		}
	};
}

export const monoFont = createMonoFontStore();
