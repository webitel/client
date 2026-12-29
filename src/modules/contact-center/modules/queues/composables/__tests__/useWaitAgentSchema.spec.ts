import { flushPromises } from '@vue/test-utils';
import { FlowsAPI } from '@webitel/api-services/api';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';

import type { Queue } from '../../types/Queue';
import { useWaitAgentSchema } from '../useWaitAgentSchema';

const getLookup = vi.spyOn(FlowsAPI, 'getLookup');

const queue = (waitAgentSchemaId?: number) =>
	ref({
		payload:
			waitAgentSchemaId === undefined
				? {}
				: {
						waitAgentSchemaId,
					},
	} as unknown as Queue);

describe('useWaitAgentSchema', () => {
	beforeEach(() => {
		getLookup.mockReset();
		getLookup.mockResolvedValue({
			items: [
				{
					id: '7',
					name: 'No agents',
				},
			],
		} as never);
	});

	it('loads the name of the saved schema', async () => {
		const { waitAgentSchema } = useWaitAgentSchema(queue(7), ref(true));
		await flushPromises();

		expect(waitAgentSchema.value?.name).toBe('No agents');
	});

	it('shows the id without read access', async () => {
		const { waitAgentSchema } = useWaitAgentSchema(queue(7), ref(false));
		await flushPromises();

		expect(waitAgentSchema.value?.name).toBe('7');
		expect(getLookup).not.toHaveBeenCalled();
	});

	it('writes a numeric id and removes the key on clear', () => {
		const draft = queue();
		const { selectWaitAgentSchema } = useWaitAgentSchema(draft, ref(true));

		selectWaitAgentSchema({
			id: '7',
			name: 'No agents',
		});
		expect(draft.value.payload.waitAgentSchemaId).toBe(7);

		selectWaitAgentSchema({});
		expect('waitAgentSchemaId' in draft.value.payload).toBe(false);
	});
});
