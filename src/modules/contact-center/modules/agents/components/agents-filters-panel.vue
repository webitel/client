<template>
  <table-filters-panel
    :filter-options="filtersOptions"
    :filters-manager="filtersManager"
    :has-read-access="hasReadAccess"
    static-mode
    @filter:add="addFilter"
    @filter:update="updateFilter"
    @filter:delete="deleteFilter"
    @filter:reset-all="resetFilters"
  />
</template>

<script lang="ts" setup>
import {
	FilterOption,
	TableFiltersPanelComponent as TableFiltersPanel,
} from '@webitel/ui-datalist/filters';
import { storeToRefs } from 'pinia';

import { useUserinfoStore } from '../../../../userinfo/stores/userinfoStore';
import {
	defaultUserStatusFilter,
	filtersOptions,
} from '../configs/filtersOptions';
import { useAgentsDatalistStore } from '../stores/datalist/agentsDatalistStore';

const userinfoStore = useUserinfoStore();
const { hasReadAccess } = userinfoStore;

const agentsDatalistStore = useAgentsDatalistStore();
const { filtersManager } = storeToRefs(agentsDatalistStore);
const { addFilter, updateFilter, deleteFilter } = agentsDatalistStore;

const resetFilters = () => {
	filtersManager.value.reset({
		exclude: [
			'search',
			FilterOption.UserStatus,
		],
	});
	filtersManager.value.updateFilter(defaultUserStatusFilter());
};
</script>
