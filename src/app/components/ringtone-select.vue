<template>
  <div class="ringtone-select">
    <wt-single-select
      :model-value="model || undefined"
      :disabled="disabled"
      :label="label"
      :options="options"
      :show-clear="showClear"
      data-key="name"
      option-label="label"
      option-value="name"
      @update:model-value="model = $event ?? ''"
    />
    <wt-player
      v-if="selectedRingtone && isPlayerShown"
      :autoplay="false"
      :closable="closablePlayer"
      :file-name="selectedRingtone?.label"
      :src="audioSrc"
      position="static"
      @close="isPlayerShown = false"
    />
  </div>
</template>

<script lang="ts" setup>
import { type Ringtone, RingtonesAPI } from '@webitel/api-services/api';
import { WtPlayer } from '@webitel/ui-sdk/components';
import { computed, onMounted, ref, watch } from 'vue';

const model = defineModel<string>();

withDefaults(
	defineProps<{
		label?: string;
		disabled?: boolean;
		showClear?: boolean;
		closablePlayer?: boolean;
	}>(),
	{
		showClear: true,
		closablePlayer: true,
	},
);

const options = ref<Ringtone[]>([]);
const isPlayerShown = ref(true);

const selectedRingtone = computed(() =>
	options.value.find(({ name }) => name === model.value),
);

const audioSrc = computed(() => ({
	src: `${import.meta.env.VITE_RINGTONES_URL}/${model.value}`,
	type: 'audio/mp3',
}));

watch(model, () => {
	isPlayerShown.value = true;
});

onMounted(async () => {
	options.value = await RingtonesAPI.getList();
});
</script>

<style scoped>
.ringtone-select {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}
</style>
