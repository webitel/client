<template>
  <section class="opened-user-communications">
    <header class="opened-card-header">
      <h3 class="opened-card-header__title">
        {{ t('objects.directory.users.communications') }}
      </h3>
    </header>
    <div class="opened-card-input-grid">
      <wt-input-text
        v-model:model-value="modelValue.email"
        :disabled="disableUserCardInput"
        :label="t('objects.email')"
        :regle-validation="validationFields?.email"
      />

      <wt-single-select
        v-model:model-value="modelValue.contact"
        :disabled="disableUserCardInput || !hasContactsReadAccess"
        :label="t('vocabulary.contact', 1)"
        :search-method="ContactsAPI.getLookup"
      />

      <wt-input-text
        v-model:model-value="modelValue.chatName"
        :disabled="disableUserCardInput"
        :label="t('objects.directory.users.chatName')"
        :regle-validation="validationFields?.chatName"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { ContactsAPI } from '@webitel/api-services/api';
import type { UserCard } from '@webitel/api-services/validations';
import type { CardValidationFields } from '@webitel/ui-datalist/card';
import { WtObject } from '@webitel/ui-sdk/enums';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { useUserAccessControl } from '../../../../../app/composables/useUserAccessControl';

const modelValue = defineModel<UserCard>({
	required: true,
});

defineProps<{
	validationFields?: CardValidationFields<UserCard>;
}>();

const { t } = useI18n();

const { disableUserInput } = useUserAccessControl(WtObject.User);
const disableUserCardInput = computed(
	() =>
		disableUserInput.value ||
		(!!modelValue.value.id && !!modelValue.value.deactivated),
);
const { hasReadAccess: hasContactsReadAccess } = useUserAccessControl(
	WtObject.Contact,
);
</script>
