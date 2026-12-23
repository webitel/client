import { afterEach, describe, expect, it, vi } from 'vitest';

import openMessengerWindow from '../openMessengerWindow';

describe('openMessengerWindow', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('passes on only messages of the popup from the setup page origin', () => {
		const popup = {
			close: vi.fn(),
		} as unknown as Window;
		vi.spyOn(window, 'open').mockReturnValue(popup);
		const listener = vi.fn();
		openMessengerWindow({
			url: 'https://example.com/chat/bot?pages=setup',
			listener,
		});
		const send = (origin: string) => {
			const message = new MessageEvent('message', {
				origin,
			});
			Object.defineProperty(message, 'source', {
				value: popup,
			});
			window.dispatchEvent(message);
		};

		send('https://other.example.com');
		send('https://example.com');

		expect(listener).toHaveBeenCalledTimes(1);
	});
});
