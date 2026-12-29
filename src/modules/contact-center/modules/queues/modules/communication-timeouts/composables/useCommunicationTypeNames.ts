import { CommunicationsAPI } from '@webitel/api-services/api';
import { type Ref, ref, watch } from 'vue';

import type { CommunicationTypeLookup } from '../validations/communicationTimeout.validations';

export const useCommunicationTypeNames = (
	typeIds: Ref<number[]>,
	hasReadAccess: Ref<boolean>,
) => {
	const typeNames = ref<Record<number, string>>({});

	const loadTypeNames = async (ids: number[]) => {
		if (!hasReadAccess.value || !ids.length) return;
		try {
			const { items } = await CommunicationsAPI.getLookup({
				id: ids,
				size: ids.length,
			});
			const loaded: Record<number, string> = {};
			for (const { id, name } of items as CommunicationTypeLookup[]) {
				if (name) loaded[Number(id)] = name;
			}
			typeNames.value = {
				...typeNames.value,
				...loaded,
			};
		} catch {
			return;
		}
	};

	const reloadTypeNames = () => loadTypeNames(typeIds.value);

	watch(
		typeIds,
		(ids) => loadTypeNames(ids.filter((id) => !(id in typeNames.value))),
		{
			immediate: true,
		},
	);

	return {
		typeNames,
		reloadTypeNames,
	};
};
