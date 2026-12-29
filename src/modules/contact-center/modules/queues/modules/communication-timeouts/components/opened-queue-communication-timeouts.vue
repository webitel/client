<template>
  <section class="table-section">
    <communication-timeout-popup
      :shown="editedTypeId !== null"
      :item="editedItem"
      :item-name="editedItemName"
      :taken-type-ids="takenTypeIds"
      @close="closePopup"
      @save="saveItem"
    />

    <header class="table-title">
      <h3 class="table-title__title">
        {{ t('objects.ccenter.queues.communicationTimeouts.title') }}
      </h3>
      <div class="table-title__actions-wrap">
        <wt-action-bar
          :include="[IconAction.ADD, IconAction.REFRESH, IconAction.DELETE]"
          :disabled:add="disableUserInput"
          :disabled:refresh="disableUserInput"
          :disabled:delete="disableUserInput || !selectedRows.length"
          @click:add="add"
          @click:refresh="reloadTypeNames"
          @click:delete="removeRows(selectedRows)"
        >
          <template #search-bar>
            <wt-search-bar
              :value="search"
              @input="search = $event"
            />
          </template>
        </wt-action-bar>
      </div>
    </header>

    <div class="table-section__table-wrapper">
      <wt-empty
        v-show="showEmpty"
        :image="imageEmpty"
        :text="textEmpty"
      />

      <wt-table
        v-show="rows.length"
        :data="rows"
        :grid-actions="!disableUserInput"
        :headers="headers"
        :selected="selectedRows"
        data-key="typeId"
        sortable
        @sort="sort"
        @update:selected="updateSelected"
      >
        <template #name="{ item }">
          {{ item.name }}
        </template>
        <template #timeout="{ item }">
          {{ item.timeout }}
        </template>
        <template #actions="{ item }">
          <wt-icon-action
            :disabled="disableUserInput"
            action="edit"
            @click="edit(item)"
          />
          <wt-icon-action
            :disabled="disableUserInput"
            action="delete"
            @click="removeRows([item])"
          />
        </template>
      </wt-table>
      <wt-pagination
        :next="hasNext"
        :prev="page > 1"
        :size="size"
        debounce
        @change="updateSize"
        @next="page += 1"
        @prev="page -= 1"
      />
    </div>
  </section>
</template>

<script lang="ts" setup>
import { IconAction, WtObject } from '@webitel/ui-sdk/enums';
import type { SortOrder } from '@webitel/ui-sdk/scripts/sortQueryAdapters';
import { useTableEmpty } from '@webitel/ui-sdk/src/modules/TableComponentModule/composables/useTableEmpty';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { useUserAccessControl } from '../../../../../../../app/composables/useUserAccessControl';
import type { Queue } from '../../../types/Queue';
import {
	type CommunicationTimeout,
	type CommunicationTimeoutRow,
	type CommunicationTimeoutSortField,
	useCommunicationTimeouts,
} from '../composables/useCommunicationTimeouts';
import { useCommunicationTypeNames } from '../composables/useCommunicationTypeNames';
import CommunicationTimeoutPopup from './opened-queue-communication-timeouts-popup.vue';

const modelValue = defineModel<Queue>({
	required: true,
});

const { t } = useI18n();

const { disableUserInput } = useUserAccessControl();
const { hasReadAccess: hasCommunicationsReadAccess } = useUserAccessControl(
	WtObject.Communication,
);

const { typeNames, reloadTypeNames } = useCommunicationTypeNames(
	computed<number[]>(() =>
		(modelValue.value.payload?.communicationTimeouts ?? []).map(
			({ typeId }: CommunicationTimeout) => typeId,
		),
	),
	hasCommunicationsReadAccess,
);

const {
	communicationTimeouts,
	add: addItem,
	update,
	removeRows,
	search,
	sortField,
	sortOrder,
	updateSort,
	page,
	size,
	updateSize,
	hasNext,
	rows,
	selectedRows,
	updateSelected,
} = useCommunicationTimeouts(modelValue, typeNames);

const headers = computed(() =>
	[
		{
			value: 'name',
			field: 'name',
			text: t('objects.lookups.communications.communications', 1),
		},
		{
			value: 'timeout',
			field: 'timeout',
			text: t('objects.ccenter.queues.communicationTimeouts.originateTimeout'),
		},
	].map((header) => ({
		...header,
		sort: header.field === sortField.value ? sortOrder.value : null,
	})),
);

const sort = (
	{
		field,
	}: {
		field: CommunicationTimeoutSortField;
	},
	order: SortOrder,
) => updateSort(field, order);

const {
	showEmpty,
	image: imageEmpty,
	text: textEmpty,
} = useTableEmpty({
	dataList: rows,
	filters: computed(() => ({
		search: search.value,
	})),
});

const editedTypeId = ref<number | 'new' | null>(null);

const editedItem = computed(() =>
	communicationTimeouts.value.find(
		({ typeId }) => typeId === editedTypeId.value,
	),
);

const editedItemName = computed(() =>
	editedItem.value ? typeNames.value[editedItem.value.typeId] : undefined,
);

const takenTypeIds = computed(() =>
	communicationTimeouts.value
		.map(({ typeId }) => typeId)
		.filter((typeId) => typeId !== editedTypeId.value),
);

const add = () => {
	editedTypeId.value = 'new';
};

const edit = ({ typeId }: CommunicationTimeoutRow) => {
	editedTypeId.value = typeId;
};

const closePopup = () => {
	editedTypeId.value = null;
};

const saveItem = (item: CommunicationTimeout) => {
	if (typeof editedTypeId.value === 'number') {
		update(editedTypeId.value, item);
	} else {
		addItem(item);
	}
	closePopup();
};
</script>
