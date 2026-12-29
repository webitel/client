<template>
  <section>
    <header class="opened-card-header">
      <h3 class="opened-card-header__title">
        {{ t('objects.generalInfo') }}
      </h3>
    </header>
    <div class="opened-card-input-grid">
      <wt-input-text
        v-model:model-value="modelValue.name"
        :disabled="disableUserInput"
        :label="t('objects.name')"
        :regle-validation="validationFields?.name"
        required
      />
      <wt-single-select
        v-model:model-value="modelValue.calendar"
        :disabled="disableUserInput || !hasCalendarsReadAccess"
        :label="t('objects.lookups.calendars.calendars', 1)"
        :regle-validation="validationFields?.calendar"
        :required="isFieldRequired('calendar')"
        :search-method="CalendarsAPI.getLookup"
      />
      <wt-single-select
        v-model:model-value="modelValue.dncList"
        :disabled="disableUserInput || !hasListsReadAccess"
        :label="t('objects.ccenter.queues.blacklist')"
        :search-method="BlacklistsAPI.getLookup"
      />
      <wt-input-number
        v-model:model-value="modelValue.priority"
        :disabled="disableUserInput"
        :label="t('objects.ccenter.queues.priority')"
        :regle-validation="validationFields?.priority"
      />

      <wt-single-select
        v-if="specificControls.strategy"
        v-model:model-value="modelValue.strategy"
        :disabled="disableUserInput"
        :label="t('objects.ccenter.queues.strategy')"
        :options="strategyOptions"
        :regle-validation="validationFields?.strategy"
        :show-clear="false"
        data-key="value"
        option-value="value"
        required
      />

      <wt-single-select
        v-if="specificControls.team"
        v-model:model-value="modelValue.team"
        :disabled="disableUserInput || !hasTeamsReadAccess"
        :label="t('objects.team')"
        :regle-validation="validationFields?.team"
        :search-method="TeamsAPI.getLookup"
      />

      <wt-single-select
        v-if="specificControls.ringtone"
        v-model:model-value="modelValue.ringtone"
        :disabled="disableUserInput || !hasMediaReadAccess"
        :label="t('objects.ccenter.queues.ringtone')"
        :search-method="MediaAPI.getLookup"
      />

      <wt-single-select
        v-if="specificControls.schema"
        v-model:model-value="modelValue.schema"
        :disabled="disableUserInput || !hasFlowsReadAccess"
        :label="t('objects.routing.flow.flow', 1)"
        :regle-validation="validationFields?.schema"
        :search-method="hasFlowsReadAccess && FlowsAPI.getLookup"
        required
      />

      <wt-single-select
        v-if="specificControls.doSchema"
        v-model:model-value="modelValue.doSchema"
        :disabled="disableUserInput || !hasFlowsReadAccess"
        :label="t('objects.ccenter.queues.preSchema')"
        :search-method="hasFlowsReadAccess && loadServiceFlowOptions"
      />

      <wt-single-select
        v-if="specificControls.resourceStrategy"
        v-model:model-value="modelValue.payload.resourceStrategy"
        :disabled="disableUserInput"
        :label="t('objects.ccenter.queues.resourceStrategy.resourceStrategy')"
        :options="resourceStrategyOptions"
        :regle-validation="validationFields?.payload?.$fields?.resourceStrategy"
        data-key="value"
        option-value="value"
        required
      />

      <wt-single-select
        v-if="specificControls.afterSchema"
        v-model:model-value="modelValue.afterSchema"
        :disabled="disableUserInput || !hasFlowsReadAccess"
        :label="t('objects.ccenter.queues.afterSchema')"
        :search-method="hasFlowsReadAccess && loadServiceFlowOptions"
      />

      <wt-single-select
        v-if="specificControls.grantee"
        v-model:model-value="modelValue.grantee"
        :disabled="disableUserInput || !hasRolesReadAccess"
        :label="t('objects.permissions.object.grantee')"
        :search-method="RolesAPI.getLookup"
      />

      <wt-multi-select
        v-model:model-value="modelValue.tags"
        :disabled="disableUserInput"
        :label="t('vocabulary.tag', 2)"
        :search-method="QueuesAPI.getQueuesTags"
        allow-custom-values
        chips-view
        data-key="name"
        option-label="name"
      />

      <wt-single-select
        v-if="specificControls.waitAgentSchema"
        :disabled="disableUserInput || !hasFlowsReadAccess"
        :label="t('objects.ccenter.queues.waitAgentSchema')"
        :label-props="{ hint: t('objects.ccenter.queues.waitAgentSchemaHint') }"
        :model-value="modelValue.payload.waitAgentSchemaId"
        :search-method="hasFlowsReadAccess && loadWaitAgentSchemaOptions"
        option-value="id"
        @update:model-value="setWaitAgentSchemaId"
      />

      <wt-textarea
        v-model:model-value="modelValue.description"
        :disabled="disableUserInput"
        :label="t('objects.description')"
      />

      <wt-switcher
        v-if="specificControls.sequentialCommunications"
        v-model:model-value="modelValue.payload.sequentialCommunications"
        :disabled="disableUserInput"
        :label="t('objects.ccenter.queues.sequentialCommunications')"
        :label-props="{ hint: t('objects.ccenter.queues.sequentialCommunicationsHint') }"
      />
    </div>
  </section>
</template>

<script lang="ts" setup>
import {
	BlacklistsAPI,
	CalendarsAPI,
	FlowsAPI,
	MediaAPI,
	QueuesAPI,
	RolesAPI,
	TeamsAPI,
} from '@webitel/api-services/api';
import {
	QueueStrategyList,
	TypesResourceStrategy,
} from '@webitel/api-services/enums';
import { EngineRoutingSchemaType } from '@webitel/api-services/gen/models';
import type { flexibleLookupSchema } from '@webitel/api-services/validations';
import { WtObject } from '@webitel/ui-sdk/enums';
import { kebabToCamel } from '@webitel/ui-sdk/src/scripts/caseConverters';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { z } from 'zod';
import { useUserAccessControl } from '../../../../../app/composables/useUserAccessControl';
import { useQueueTypeControls } from '../composables/useQueueTypeControls';
import type { Queue } from '../types/Queue';

const modelValue = defineModel<Queue>({
	required: true,
});

defineProps<{
	// biome-ignore lint/suspicious/noExplicitAny: regle's field status shape
	validationFields?: Record<string, any>;
}>();

const { t } = useI18n();

const { disableUserInput } = useUserAccessControl();
const { hasReadAccess: hasCalendarsReadAccess } = useUserAccessControl(
	WtObject.Calendar,
);
const { hasReadAccess: hasListsReadAccess } = useUserAccessControl(
	WtObject.Blacklist,
);
const { hasReadAccess: hasTeamsReadAccess } = useUserAccessControl(
	WtObject.Team,
);
const { hasReadAccess: hasFlowsReadAccess } = useUserAccessControl(
	WtObject.Flow,
);
const { hasReadAccess: hasMediaReadAccess } = useUserAccessControl(
	WtObject.Media,
);
const { hasReadAccess: hasRolesReadAccess } = useUserAccessControl(
	WtObject.Role,
);

const { specificControls, isFieldRequired } = useQueueTypeControls(
	() => modelValue.value?.type as number | undefined,
);

const strategyOptions = computed(() =>
	QueueStrategyList.map(({ value }) => ({
		value,
		name: t(`objects.ccenter.queues.queueStrategy.${value}`),
	})),
);

const resourceStrategyOptions = computed(() =>
	Object.values(TypesResourceStrategy).map((value) => ({
		value,
		name: t(`objects.ccenter.queues.resourceStrategy.${kebabToCamel(value)}`),
	})),
);

const loadServiceFlowOptions = (params: object) =>
	FlowsAPI.getLookup({
		...params,
		type: [
			EngineRoutingSchemaType.Service,
		],
	});

const loadWaitAgentSchemaOptions = async (params: object) => {
	const { items, next } = await loadServiceFlowOptions(params);
	return {
		items: items.map((item: z.infer<typeof flexibleLookupSchema>) => ({
			...item,
			id: Number(item.id),
		})),
		next,
	};
};

const setWaitAgentSchemaId = (id?: number | string) => {
	if (id) {
		modelValue.value.payload.waitAgentSchemaId = Number(id);
	} else {
		delete modelValue.value.payload.waitAgentSchemaId;
	}
};
</script>
