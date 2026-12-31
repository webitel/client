import { describe, expect, it } from 'vitest';

import { generateDevicePassword } from '../generateDevicePassword';
import { generateHotdeskAccount } from '../generateHotdeskAccount';

describe('generateDevicePassword', () => {
	it('makes a new long password each time', () => {
		const first = generateDevicePassword();

		expect(first).toMatch(/^[A-Za-z0-9]{20}$/);
		expect(generateDevicePassword()).not.toBe(first);
	});

	it('keeps the hotdesk account format', () => {
		expect(generateHotdeskAccount()).toMatch(/^hot-[a-z0-9]{7}$/);
	});
});
