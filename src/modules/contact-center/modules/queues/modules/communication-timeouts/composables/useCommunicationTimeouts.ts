import type { SortOrder } from '@webitel/ui-sdk/scripts/sortQueryAdapters';
import { orderBy } from 'lodash-es';
import { computed, type Ref, ref, watch } from 'vue';

import type { Queue, QueuePayload } from '../../../types/Queue';
import type { CommunicationTypeLookup } from '../validations/communicationTimeout.validations';

export type CommunicationTimeout = NonNullable<
	QueuePayload['communicationTimeouts']
>[number];

export type CommunicationTimeoutRow = CommunicationTimeout & {
	name: string;
};

export type CommunicationTimeoutSortField = 'name' | 'timeout';

export const excludeTakenTypes = <Option extends CommunicationTypeLookup>(
	options: Option[],
	takenTypeIds: number[],
) => options.filter(({ id }) => !takenTypeIds.includes(Number(id)));

export const useCommunicationTimeouts = (
	queue: Ref<Queue>,
	typeNames: Ref<Record<number, string>>,
) => {
	const communicationTimeouts = computed<CommunicationTimeout[]>(
		() => queue.value.payload?.communicationTimeouts ?? [],
	);

	const write = (items: CommunicationTimeout[]) => {
		if (!queue.value.payload) queue.value.payload = {};
		queue.value.payload.communicationTimeouts = items;
	};

	const add = (item: CommunicationTimeout) =>
		write([
			...communicationTimeouts.value,
			item,
		]);

	const update = (typeId: number, item: CommunicationTimeout) =>
		write(
			communicationTimeouts.value.map((current) =>
				current.typeId === typeId ? item : current,
			),
		);

	const search = ref('');
	const sortField = ref<CommunicationTimeoutSortField>();
	const sortOrder = ref<SortOrder>(null);
	const page = ref(1);
	const size = ref(10);

	const filteredRows = computed<CommunicationTimeoutRow[]>(() => {
		const query = search.value.trim().toLowerCase();
		const rows = communicationTimeouts.value
			.map(({ typeId, timeout }) => ({
				typeId,
				timeout,
				name: typeNames.value[typeId] ?? String(typeId),
			}))
			.filter(({ name }) => name.toLowerCase().includes(query));
		const field = sortField.value;

		if (!field || !sortOrder.value) return rows;

		return orderBy(
			rows,
			[
				(row) => (field === 'name' ? row.name.toLowerCase() : row.timeout),
			],
			[
				sortOrder.value,
			],
		);
	});

	const pageCount = computed(() =>
		Math.max(1, Math.ceil(filteredRows.value.length / size.value)),
	);

	const rows = computed(() =>
		filteredRows.value.slice(
			(page.value - 1) * size.value,
			page.value * size.value,
		),
	);

	const hasNext = computed(() => page.value < pageCount.value);

	watch(search, () => {
		page.value = 1;
	});

	watch(pageCount, (count) => {
		if (page.value > count) page.value = count;
	});

	const updateSort = (
		{
			field,
		}: {
			field: CommunicationTimeoutSortField;
		},
		order: SortOrder,
	) => {
		sortField.value = field;
		sortOrder.value = order;
	};

	const updateSize = (value: number) => {
		size.value = value;
		page.value = 1;
	};

	const selectedTypeIds = ref<number[]>([]);

	const selectedRows = computed(() =>
		rows.value.filter(({ typeId }) => selectedTypeIds.value.includes(typeId)),
	);

	const updateSelected = (selected: CommunicationTimeoutRow[]) => {
		selectedTypeIds.value = selected.map(({ typeId }) => typeId);
	};

	const removeRows = (deleted: CommunicationTimeoutRow[]) => {
		const typeIds = deleted.map(({ typeId }) => typeId);
		write(
			communicationTimeouts.value.filter(
				({ typeId }) => !typeIds.includes(typeId),
			),
		);
		selectedTypeIds.value = [];
	};

	return {
		communicationTimeouts,
		add,
		update,
		removeRows,
		search,
		sortField,
		sortOrder,
		updateSort,
		page,
		size,
		updateSize,
		hasNext,
		rows,
		selectedRows,
		updateSelected,
	};
};
