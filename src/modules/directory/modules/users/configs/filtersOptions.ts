import { UserStatus } from '@webitel/api-services/enums';
import {
	createFilterConfig,
	type FilterConfigDefinition,
	FilterOption,
} from '@webitel/ui-datalist/filters';

export const filterConfigs = {
	[FilterOption.UserStatus]: createFilterConfig({
		name: FilterOption.UserStatus,
		showFilterName: true,
		notDeletable: true,
	}),
} satisfies Record<string, FilterConfigDefinition>;

export const filtersOptions: FilterConfigDefinition[] =
	Object.values(filterConfigs);

export const defaultUserStatusFilter = () => ({
	name: FilterOption.UserStatus,
	value: UserStatus.Active,
});
