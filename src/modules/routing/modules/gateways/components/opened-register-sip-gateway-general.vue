<template>
  <section>
    <header class="opened-card-header">
      <h3 class="opened-card-header__title">
        {{ $t('objects.generalInfo') }}
      </h3>
    </header>
    <div class="opened-card-input-grid">
      <wt-input-text
        :disabled="disableUserInput"
        :label="$t('objects.name')"
        :model-value="itemInstance.name"
        @update:model-value="setItemProp({ prop: 'name', value: $event })"
      />
      <wt-input-text
        :disabled="disableUserInput"
        :label="$t('objects.routing.gateways.account')"
        :v="v.itemInstance.account"
        :model-value="itemInstance.account"
        required
        @update:model-value="setItemProp({ prop: 'account', value: $event })"
      />
      <wt-input-text
        :disabled="disableUserInput"
        :label="$t('objects.routing.gateways.authID')"
        :model-value="itemInstance.username"
        @update:model-value="setItemProp({ prop: 'username', value: $event })"
      />
      <wt-password
        hide-hash
        :disabled="disableUserInput"
        :v="v.itemInstance.password"
        :model-value="itemInstance.password"
        required
        :actions="passwordActions"
        @update:model-value="setItemProp({ prop: 'password', value: $event })"
      />
      <wt-single-select
        :disabled="disableUserInput || !hasFlowsReadAccess"
        :label="$t('objects.routing.schema')"
        :search-method="hasFlowsReadAccess && loadDropdownOptionsList"
        :model-value="itemInstance.schema"
        @update:model-value="setItemProp({ prop: 'schema', value: $event })"
      />
      <wt-input-text
        :disabled="disableUserInput"
        :label="$t('objects.routing.gateways.outboundProxy')"
        :v="v.itemInstance.proxy"
        :model-value="itemInstance.proxy"
        required
        @update:model-value="setItemProp({ prop: 'proxy', value: $event })"
      />
      <wt-textarea
        :disabled="disableUserInput"
        :label="$t('objects.description')"
        :model-value="itemInstance.usage"
        @update:model-value="setItemProp({ prop: 'usage', value: $event })"
      />
      <wt-input-number
        :disabled="disableUserInput"
        :label="$t('objects.routing.gateways.expire')"
        :v="v.itemInstance.expires"
        :model-value="itemInstance.expires"
        required
        @update:model-value="setItemProp({ prop: 'expires', value: $event })"
      />
    </div>
  </section>
</template>

<script>
import { FlowsAPI } from '@webitel/api-services/api';
import { PasswordAction, WtObject } from '@webitel/ui-sdk/enums';
import { useUserAccessControl } from '../../../../../app/composables/useUserAccessControl';
import openedTabComponentMixin from '../../../../../app/mixins/objectPagesMixins/openedObjectTabMixin/openedTabComponentMixin';
export default {
	name: 'OpenedSipGatewayRegisterGeneral',
	mixins: [
		openedTabComponentMixin,
	],
	setup: () => {
		const { disableUserInput } = useUserAccessControl();
		const { hasReadAccess: hasFlowsReadAccess } = useUserAccessControl(
			WtObject.Flow,
		);
		return {
			disableUserInput,
			hasFlowsReadAccess,
			passwordActions: [
				PasswordAction.Copy,
				PasswordAction.Generate,
			],
		};
	},
	methods: {
		loadDropdownOptionsList(params) {
			return FlowsAPI.getLookup(params);
		},
	},
};
</script>

<style
  lang="scss"
  scoped
></style>
