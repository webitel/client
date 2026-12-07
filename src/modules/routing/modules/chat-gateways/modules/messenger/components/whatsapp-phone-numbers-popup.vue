<template>
  <wt-popup
    :shown="!!numbers"
    :size="ComponentSize.LG"
    @close="emit('close')"
  >
    <template #title>
      {{ t('objects.routing.chatGateways.messenger.whatsapp.phoneNumberDetails') }}
    </template>
    <template #main>
      <wt-table
        :data="numbers ?? []"
        :grid-actions="false"
        :headers="headers"
        :selectable="false"
      >
        <template #number="{ item }">
          {{ item.displayPhoneNumber }}
        </template>
        <template #name="{ item }">
          {{ item.verifiedName }}
        </template>
        <template #review="{ item }">
          {{ item.nameStatus }}
        </template>
        <template #status="{ item }">
          {{ item.status }}
        </template>
      </wt-table>
    </template>
    <template #actions>
      <wt-button
        :color="ButtonColor.SECONDARY"
        @click="emit('close')"
      >
        {{ t('objects.close') }}
      </wt-button>
    </template>
  </wt-popup>
</template>

<script lang="ts" setup>
import type { WhatsappPhoneNumber } from '@webitel/api-services/api';
import { ButtonColor, ComponentSize } from '@webitel/ui-sdk/enums';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

/** [Claude] all phone numbers of a whatsapp business account; shown while set */
defineProps<{
	numbers: WhatsappPhoneNumber[] | null;
}>();

const emit = defineEmits<{
	close: [];
}>();

const { t } = useI18n();

const headers = computed(() => [
	{
		value: 'number',
		text: t('objects.routing.chatGateways.messenger.whatsapp.number'),
	},
	{
		value: 'name',
		text: t('objects.name'),
	},
	{
		value: 'review',
		text: t('objects.routing.chatGateways.messenger.whatsapp.review'),
	},
	{
		value: 'status',
		text: t('objects.routing.chatGateways.messenger.whatsapp.status'),
	},
]);
</script>
