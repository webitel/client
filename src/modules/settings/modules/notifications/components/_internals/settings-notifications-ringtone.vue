<template>
  <settings-section-wrapper>
    <template #title>
      {{ t('settings.ringtones.title') }}
    </template>
    <template #default>

        <wt-checkbox
          :selected="isCustomRingtone"
          :label="t('settings.ringtones.customRingtone')"
          @update:selected="toggleCustomRingtone"
        />
        <ringtone-select
          :model-value="ringtone"
          :disabled="!isCustomRingtone"
          :show-clear="false"
          :closable-player="false"
          :label="t('settings.ringtones.ringtone')"
          @update:model-value="selectRingtone"
        />
        <wt-button
          :disabled="isRingtoneSaved"
          class="settings-notifications-ringtone__save"
          @click="saveRingtone"
        >
          {{ t('objects.save') }}
        </wt-button>

    </template>
  </settings-section-wrapper>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import RingtoneSelect from '../../../../../../app/components/ringtone-select.vue';
import SettingsSectionWrapper from '../../../../components/_internals/settings-section-wrapper.vue';
import { useRingtone } from '../../composables/useRingtone';

const { t } = useI18n();

const {
	isCustomRingtone,
	ringtone,
	isRingtoneSaved,
	toggleCustomRingtone,
	selectRingtone,
	saveRingtone,
} = useRingtone();
</script>

<style scoped>
.settings-notifications-ringtone__save {
  align-self: flex-end;
}
</style>

