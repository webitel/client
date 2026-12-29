import { describe, expect, it } from 'vitest';
import { nextTick, ref } from 'vue';

import type { Queue } from '../../../../types/Queue';
import { communicationTimeoutSchema } from '../../validations/communicationTimeout.validations';
import {
	excludeTakenTypes,
	useCommunicationTimeouts,
} from '../useCommunicationTimeouts';

const setup = (
	communicationTimeouts?: {
		typeId: number;
		timeout: number;
	}[],
) => {
	const queue = ref({
		payload: {
			communicationTimeouts,
		},
	} as unknown as Queue);
	const typeNames = ref<Record<number, string>>({
		1: 'Mobile',
		2: 'Home',
		3: 'Work',
	});

	return {
		queue,
		...useCommunicationTimeouts(queue, typeNames),
	};
};

const items = () => [
	{
		typeId: 1,
		timeout: 30,
	},
	{
		typeId: 2,
		timeout: 10,
	},
	{
		typeId: 3,
		timeout: 20,
	},
];

describe('useCommunicationTimeouts', () => {
	it('adds into a payload that has no collection yet', () => {
		const { queue, add } = setup();

		add({
			typeId: 1,
			timeout: 30,
		});

		expect(queue.value.payload.communicationTimeouts).toEqual([
			{
				typeId: 1,
				timeout: 30,
			},
		]);
	});

	it('replaces the edited row, even when its type changes', () => {
		const { queue, update } = setup(items());

		update(2, {
			typeId: 4,
			timeout: 60,
		});

		expect(
			queue.value.payload.communicationTimeouts.map(
				({ typeId }: { typeId: number }) => typeId,
			),
		).toEqual([
			1,
			4,
			3,
		]);
	});

	it('keeps an empty array after deleting every row', () => {
		const { queue, rows, removeRows } = setup(items());

		removeRows(rows.value);

		expect(queue.value.payload.communicationTimeouts).toEqual([]);
	});

	it('shows the id of a type without a name', () => {
		const { rows } = setup([
			{
				typeId: 9,
				timeout: 5,
			},
		]);

		expect(rows.value[0].name).toBe('9');
	});

	it('searches by type name and sorts by either column', () => {
		const { rows, search, updateSort } = setup(items());
		const names = () => rows.value.map(({ name }) => name);

		updateSort(
			{
				field: 'timeout',
			},
			'asc',
		);
		expect(names()).toEqual([
			'Home',
			'Work',
			'Mobile',
		]);

		updateSort(
			{
				field: 'name',
			},
			'desc',
		);
		expect(names()).toEqual([
			'Work',
			'Mobile',
			'Home',
		]);

		search.value = 'o';
		expect(names()).toEqual([
			'Work',
			'Mobile',
			'Home',
		]);

		search.value = 'mob';
		expect(names()).toEqual([
			'Mobile',
		]);
	});

	it('pages the rows and steps back when a page empties', async () => {
		const { rows, page, hasNext, updateSize, removeRows } = setup(items());

		updateSize(2);
		expect(hasNext.value).toBe(true);

		page.value = 2;
		expect(rows.value).toHaveLength(1);
		await nextTick();

		removeRows(rows.value);
		await nextTick();

		expect(page.value).toBe(1);
		expect(rows.value).toHaveLength(2);
	});

	it('selects only rows that are shown', () => {
		const { rows, search, selectedRows, updateSelected } = setup(items());

		updateSelected(rows.value);
		search.value = 'home';

		expect(selectedRows.value.map(({ typeId }) => typeId)).toEqual([
			2,
		]);
	});
});

describe('excludeTakenTypes', () => {
	it('drops types already in the table, matching string ids', () => {
		const options = [
			{
				id: '1',
			},
			{
				id: '2',
			},
		];

		expect(
			excludeTakenTypes(
				options,
				[
					1,
				],
			),
		).toEqual([
			{
				id: '2',
			},
		]);
	});
});

describe('communicationTimeoutSchema', () => {
	const type = {
		id: '1',
	};

	it.each([
		1,
		3600,
	])('accepts %s seconds', (timeout) => {
		expect(
			communicationTimeoutSchema.safeParse({
				type,
				timeout,
			}).success,
		).toBe(true);
	});

	it.each([
		undefined,
		0,
		1.5,
		3601,
	])('rejects %s seconds', (timeout) => {
		expect(
			communicationTimeoutSchema.safeParse({
				type,
				timeout,
			}).success,
		).toBe(false);
	});
});
