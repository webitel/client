import { FlowsAPI } from '@webitel/api-services/api';
import { computed, type Ref, ref, watch } from 'vue';

import type { Queue } from '../types/Queue';

export interface WaitAgentSchemaOption {
	id?: string | number;
	name?: string;
}

export const useWaitAgentSchema = (
	queue: Ref<Queue>,
	hasFlowsReadAccess: Ref<boolean>,
) => {
	const waitAgentSchema = ref<WaitAgentSchemaOption>();

	const schemaId = computed<number | undefined>(
		() => queue.value?.payload?.waitAgentSchemaId,
	);

	const findSchema = async (id: number) => {
		if (!hasFlowsReadAccess.value) return undefined;
		try {
			const { items } = await FlowsAPI.getLookup({
				id: [
					id,
				],
			});
			return (items as WaitAgentSchemaOption[]).find(
				(item) => Number(item.id) === id,
			);
		} catch {
			return undefined;
		}
	};

	watch(
		schemaId,
		async (id) => {
			if (!id) {
				waitAgentSchema.value = undefined;
				return;
			}
			if (Number(waitAgentSchema.value?.id) === id) return;

			const found = await findSchema(id);
			if (schemaId.value !== id) return;

			waitAgentSchema.value = found ?? {
				id: String(id),
				name: String(id),
			};
		},
		{
			immediate: true,
		},
	);

	const selectWaitAgentSchema = (schema?: WaitAgentSchemaOption | null) => {
		if (schema?.id) {
			waitAgentSchema.value = schema;
			queue.value.payload.waitAgentSchemaId = Number(schema.id);
		} else {
			waitAgentSchema.value = undefined;
			delete queue.value.payload.waitAgentSchemaId;
		}
	};

	return {
		waitAgentSchema,
		selectWaitAgentSchema,
	};
};
