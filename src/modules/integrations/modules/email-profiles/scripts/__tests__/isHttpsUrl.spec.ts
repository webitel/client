import { describe, expect, it } from 'vitest';

import { isHttpsUrl } from '../isHttpsUrl';

describe('isHttpsUrl', () => {
	it('accepts an https address', () => {
		expect(isHttpsUrl('https://login.microsoftonline.com/x')).toBe(true);
	});

	it.each([
		'javascript:void 0',
		'http://example.com',
		'/relative',
		'',
		undefined,
	])('rejects %s', (url) => {
		expect(isHttpsUrl(url)).toBe(false);
	});
});
