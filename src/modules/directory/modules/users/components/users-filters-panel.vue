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
import { useUsersDatalistStore } from '../stores/datalist/usersDatalistStore';

const userinfoStore = useUserinfoStore();
const { hasReadAccess } = userinfoStore;

const usersDatalistStore = useUsersDatalistStore();
const { filtersManager } = storeToRefs(usersDatalistStore);
const { addFilter, updateFilter, deleteFilter } = usersDatalistStore;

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
