<template>
  <wt-popup
    :shown="shown"
    size="sm"
    overflow
    @close="close"
  >
    <template #title>
      {{ popupTitle }}
    </template>
    <template #main>
      <form
        class="opened-card-input-grid opened-card-input-grid--1-col"
        @submit.prevent.stop="save"
      >
        <wt-single-select
          v-model:model-value="draft.type"
          :disabled="disableUserInput || !hasCommunicationsReadAccess"
          :label="t('objects.lookups.communications.communications', 1)"
          :regle-validation="r$.$fields.type"
          :search-method="loadTypeOptions"
          :show-clear="false"
          required
        />
        <wt-input-number
          v-model:model-value="draft.timeout"
          :disabled="disableUserInput"
          :label="t('objects.ccenter.queues.communicationTimeouts.timeoutSec')"
          :regle-validation="r$.$fields.timeout"
          required
        />
      </form>
    </template>
    <template #actions>
      <wt-button
        :disabled="disableUserInput || r$.$invalid"
        @click="save"
      >
        {{ t('objects.save') }}
      </wt-button>
      <wt-button
        color="secondary"
        @click="close"
      >
        {{ t('reusable.cancel') }}
      </wt-button>
    </template>
  </wt-popup>
</template>

<script lang="ts" setup>
import { useRegleSchema } from '@regle/schemas';
import { CommunicationsAPI } from '@webitel/api-services/api';
import { WtObject } from '@webitel/ui-sdk/enums';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import { useUserAccessControl } from '../../../../../../../app/composables/useUserAccessControl';
import {
	type CommunicationTimeout,
	excludeTakenTypes,
} from '../composables/useCommunicationTimeouts';
import { communicationTimeoutSchema } from '../validations/communicationTimeout.validations';

const props = defineProps<{
	shown: boolean;
	item?: CommunicationTimeout;
	itemName?: string;
	takenTypeIds: number[];
}>();

const emit = defineEmits<{
	close: [];
	save: [
		CommunicationTimeout,
	];
}>();

const { t } = useI18n();

const { disableUserInput } = useUserAccessControl();
const { hasReadAccess: hasCommunicationsReadAccess } = useUserAccessControl(
	WtObject.Communication,
);

interface Draft {
	type?: {
		id: string | number;
		name?: string;
	};
	timeout?: number;
}

const toDraft = (): Draft =>
	props.item
		? {
				type: {
					id: String(props.item.typeId),
					name: props.itemName ?? String(props.item.typeId),
				},
				timeout: props.item.timeout,
			}
		: {
				type: undefined,
				timeout: undefined,
			};

const draft = ref<Draft>(toDraft());

watch(
	() => props.shown,
	() => {
		draft.value = toDraft();
	},
);

const { r$ } = useRegleSchema(draft, communicationTimeoutSchema, {
	autoDirty: true,
	syncState: {
		onValidate: true,
	},
});

const popupTitle = computed(() =>
	props.item
		? t('objects.ccenter.queues.communicationTimeouts.editTimeout')
		: t('objects.ccenter.queues.communicationTimeouts.addTimeout'),
);

const loadTypeOptions = async (params: Record<string, unknown>) => {
	const { items, next } = await CommunicationsAPI.getLookup({
		...params,
		size: 1000,
	});

	return {
		items: excludeTakenTypes(
			items as {
				id?: string | number;
				name?: string;
			}[],
			props.takenTypeIds,
		),
		next,
	};
};

const close = () => emit('close');

const save = async () => {
	if (disableUserInput.value) return;

	const { valid } = await r$.$validate();
	if (!valid || !draft.value.type || !draft.value.timeout) return;

	emit('save', {
		typeId: Number(draft.value.type.id),
		timeout: draft.value.timeout,
	});
};
</script>
