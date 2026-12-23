<template>
  <wt-popup
    :shown="!!file"
    size="sm"
    overflow
    @close="close"
  >
    <template #title>
      {{ t('objects.importJSON') }}
    </template>
    <template #main>
      <p v-if="isInvalidFile">
        {{ t('objects.routing.flow.importInvalidFile') }}
      </p>
      <form v-else>
        <wt-checkbox
          v-model:selected="create"
          :label="t('objects.routing.flow.createNew')"
        />
        <wt-input-text
          v-model:model-value="flow.name"
          :label="t('objects.name')"
          :regle-validation="r$.$fields.name"
          required
        />
        <p v-if="!create && target">
          {{ t('objects.routing.flow.overwriteTarget', { name: target.name, id: target.id }) }}
        </p>
      </form>
    </template>
    <template #actions>
      <wt-button
        :disabled="isSaveDisabled"
        @click="save"
      >
        {{ t('objects.add') }}
      </wt-button>
      <wt-button
        :color="ButtonColor.SECONDARY"
        @click="close"
      >
        {{ t('objects.close') }}
      </wt-button>
    </template>
  </wt-popup>
</template>

<script setup lang="ts">
import { useRegleSchema } from '@regle/schemas';
import { FlowsAPI } from '@webitel/api-services/api';
import { type FlowCard, flowSchema } from '@webitel/api-services/validations';
import { ButtonColor } from '@webitel/ui-sdk/enums';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import { parseFlowFile } from '../../scripts/parseFlowFile';

const props = defineProps<{
	file: File | null;
}>();

const emit = defineEmits<{
	close: [];
}>();

const { t } = useI18n();

const create = ref(true);
const flow = ref<Partial<FlowCard>>({
	name: '',
});

const { r$ } = useRegleSchema(
	flow,
	flowSchema.pick({
		name: true,
	}),
	{
		autoDirty: true,
	},
);

const isInvalidFile = ref(false);
const target = ref<{
	id: string;
	name?: string;
} | null>(null);

const isSaveDisabled = computed(
	() => isInvalidFile.value || r$.$invalid || (!create.value && !target.value),
);

const close = () => emit('close');

const save = async () => {
	if (create.value) {
		await FlowsAPI.add({
			itemInstance: {
				...flow.value,
				id: undefined,
			},
		});
	} else {
		await FlowsAPI.update({
			itemId: target.value.id,
			itemInstance: flow.value,
		});
	}
	close();
};

watch(
	() => props.file,
	async (file) => {
		if (!file) return;
		const parsed = parseFlowFile(await file.text());
		isInvalidFile.value = !parsed;
		flow.value = parsed ?? {
			name: '',
		};
		r$.$touch();
	},
);

watch(
	[
		create,
		() => flow.value.id,
	],
	async ([isCreate, id]) => {
		target.value = null;
		if (isCreate || !id) return;

		const { name } = await FlowsAPI.get({
			itemId: id,
		});

		if (!create.value && flow.value.id === id) {
			target.value = {
				id: String(id),
				name,
			};
		}
	},
);
</script>
