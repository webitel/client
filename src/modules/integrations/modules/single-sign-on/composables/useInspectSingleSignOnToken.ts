const TIMEOUT = 120_000;
const INTERVAL = 300;
const CALLBACK_PATH = '/login/complete';
const LEGACY_STORAGE_KEY = 'ssoInspectToken';

const inspectResults = new Map<string, unknown>();

export const useInspectSingleSignOnToken = () => {
	localStorage.removeItem(LEGACY_STORAGE_KEY);

	const getUrl = (id: string) => `/api/login/${id}/inspect`;

	const parseTokenData = (tab) => {
		if (!tab.location.pathname.endsWith(CALLBACK_PATH)) return null;

		const bodyText = tab.document.body?.textContent?.trim();
		if (!bodyText) return null;

		return JSON.parse(bodyText);
	};

	const getTokenData = (id: string) => inspectResults.get(id) ?? null;

	const setTokenData = (id: string, data: unknown) => {
		inspectResults.set(id, data);
	};

	const watchSsoTab = (
		id: string,
		tab: Window,
		onResult: (data: any) => void,
	) => {
		const startTime = Date.now();
		let intervalId: ReturnType<typeof setInterval>;
		let finished = false;

		const finish = (data) => {
			if (finished) return;
			finished = true;

			clearInterval(intervalId);
			if (!tab.closed) tab.close();
			onResult(data);
		};

		const check = () => {
			if (tab.closed) return finish(null);
			if (Date.now() - startTime > TIMEOUT) return finish(null);

			let data = null;
			try {
				data = parseTokenData(tab);
			} catch {
				// tab is on the provider's cross-origin page, or not loaded yet
				return;
			}
			if (!data) return;

			setTokenData(id, data);
			finish(data);
		};

		check();
		if (!finished) intervalId = setInterval(check, INTERVAL);
	};

	const inspectToken = (id: string, onResult: (data: any) => void) => {
		const tab = window.open('about:blank', '_blank');
		if (!tab) {
			onResult(null);
			return;
		}

		tab.opener = null;
		tab.location.href = getUrl(id);

		watchSsoTab(id, tab, onResult);
	};

	return {
		getTokenData,
		inspectToken,
	};
};
