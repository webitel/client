import { describe, expect, it } from 'vitest';

import { parseFlowFile } from '../parseFlowFile';

const parse = (data: unknown) => parseFlowFile(JSON.stringify(data));

describe('parseFlowFile', () => {
	it('keeps the whole flow of a valid file', () => {
		const flow = {
			id: 5,
			name: 'x',
			schema: '[]',
			payload: {
				nodes: [],
			},
		};

		expect(parse(flow)).toEqual(flow);
	});

	it('turns a schema object into text', () => {
		expect(
			parse({
				name: 'x',
				schema: [],
			})?.schema,
		).toBe('[]');
	});

	it.each([
		'../../calendars/1',
		'5/../6',
		0,
		-1,
		1.5,
		null,
	])('rejects the id %s', (id) => {
		expect(
			parse({
				id,
				name: 'x',
				schema: '[]',
			}),
		).toBeNull();
	});

	it('rejects a file that is not JSON', () => {
		expect(parseFlowFile('x')).toBeNull();
	});
});
