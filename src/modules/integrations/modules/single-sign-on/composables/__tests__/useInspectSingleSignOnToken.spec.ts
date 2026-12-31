import { afterEach, describe, expect, it, vi } from 'vitest';

import { useInspectSingleSignOnToken } from '../useInspectSingleSignOnToken';

const createTab = (pathname: string) => ({
	opener: window as Window | null,
	closed: false,
	close: vi.fn(),
	location: {
		pathname,
		href: '',
	},
	document: {
		body: {
			textContent: '{"subject":"1"}',
		},
	},
});

describe('useInspectSingleSignOnToken', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.useRealTimers();
	});

	it('removes the previously stored result', () => {
		localStorage.setItem('ssoInspectToken', '{}');

		useInspectSingleSignOnToken();

		expect(localStorage.getItem('ssoInspectToken')).toBeNull();
	});

	it('opens a tab without opener and keeps the result in memory', () => {
		const tab = createTab('/api/login/complete');
		const open = vi
			.spyOn(window, 'open')
			.mockReturnValue(tab as unknown as Window);
		const onResult = vi.fn();
		const { inspectToken, getTokenData } = useInspectSingleSignOnToken();

		inspectToken('7', onResult);

		expect(open).toHaveBeenCalledWith('about:blank', '_blank');
		expect(tab.opener).toBeNull();
		expect(tab.location.href).toBe('/api/login/7/inspect');
		expect(onResult).toHaveBeenCalledWith({
			subject: '1',
		});
		expect(getTokenData('7')).toEqual({
			subject: '1',
		});
		expect(localStorage.getItem('ssoInspectToken')).toBeNull();
	});

	it('reads the result only from the callback page', () => {
		vi.useFakeTimers();
		const tab = createTab('/api/login/8/inspect');
		vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window);
		const onResult = vi.fn();
		const { inspectToken, getTokenData } = useInspectSingleSignOnToken();

		inspectToken('8', onResult);
		vi.advanceTimersByTime(1000);

		expect(onResult).not.toHaveBeenCalled();
		expect(getTokenData('8')).toBeNull();
	});
});
