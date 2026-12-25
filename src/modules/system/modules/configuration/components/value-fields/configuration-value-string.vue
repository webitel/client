<template>
  <wt-password
    v-if="descriptor?.secret"
    :label="t('vocabulary.values', 1)"
    :regle-validation="regleValidation"
    :model-value="modelValue"
    required
    @update:model-value="emit('update:modelValue', $event)"
  />
  <wt-input-text
    v-else
    :label="t('vocabulary.values', 1)"
    :regle-validation="regleValidation"
    :model-value="modelValue"
    required
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>

<script setup lang="ts">
import type { RegleSchemaFieldStatus } from '@regle/schemas';
import { useI18n } from 'vue-i18n';

import type { ParameterDescriptor } from '../../types/configuration.types';

defineProps<{
	modelValue?: string;
	regleValidation?: RegleSchemaFieldStatus<string>;
	descriptor?: ParameterDescriptor;
}>();

const emit = defineEmits<{
	'update:modelValue': [
		value: string,
	];
}>();

const { t } = useI18n();
</script>
