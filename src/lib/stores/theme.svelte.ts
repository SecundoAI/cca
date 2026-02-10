type Theme = 'agent' | 'human';

const STORAGE_KEY = 'cca-theme';

function createThemeStore() {
	let current = $state<Theme>(readFromStorage());

	function readFromStorage(): Theme {
		if (typeof window === 'undefined') return 'agent';
		const stored = localStorage.getItem(STORAGE_KEY);
		return stored === 'human' ? 'human' : 'agent';
	}

	function persist(value: Theme) {
		if (typeof window !== 'undefined') {
			localStorage.setItem(STORAGE_KEY, value);
		}
	}

	return {
		get current() {
			return current;
		},
		toggle() {
			current = current === 'agent' ? 'human' : 'agent';
			persist(current);
		}
	};
}

export const theme = createThemeStore();
