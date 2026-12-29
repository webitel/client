<template>
  <section class="table-section">
    <communication-timeout-popup
      :shown="isPopupShown"
      :item="editedRow"
      :taken-type-ids="takenTypeIds"
      @close="closePopup"
      @save="saveItem"
    />
    <delete-confirmation-popup
      :shown="isDeleteConfirmationPopup"
      :delete-count="deleteCount"
      :callback="deleteCallback"
      @close="closeDelete"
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
          @click:delete="
            askDeleteConfirmation({
              deleted: selectedRows,
              callback: () => removeRows(selectedRows),
            })
          "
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
        @sort="updateSort"
        @update:selected="updateSelected"
      >
        <template #actions="{ item }">
          <wt-icon-action
            :disabled="disableUserInput"
            action="edit"
            @click="edit(item)"
          />
          <wt-icon-action
            :disabled="disableUserInput"
            action="delete"
            @click="
              askDeleteConfirmation({
                deleted: [item],
                callback: () => removeRows([item]),
              })
            "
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
import DeleteConfirmationPopup from '@webitel/ui-sdk/src/modules/DeleteConfirmationPopup/components/delete-confirmation-popup.vue';
import { useDeleteConfirmationPopup } from '@webitel/ui-sdk/src/modules/DeleteConfirmationPopup/composables/useDeleteConfirmationPopup';
import { useTableEmpty } from '@webitel/ui-sdk/src/modules/TableComponentModule/composables/useTableEmpty';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { useUserAccessControl } from '../../../../../../../app/composables/useUserAccessControl';
import type { Queue } from '../../../types/Queue';
import {
	type CommunicationTimeout,
	type CommunicationTimeoutRow,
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

const {
	isVisible: isDeleteConfirmationPopup,
	deleteCount,
	deleteCallback,
	askDeleteConfirmation,
	closeDelete,
} = useDeleteConfirmationPopup();

const isPopupShown = ref(false);
const editedRow = ref<CommunicationTimeoutRow>();

const takenTypeIds = computed(() =>
	communicationTimeouts.value
		.map(({ typeId }) => typeId)
		.filter((typeId) => typeId !== editedRow.value?.typeId),
);

const add = () => {
	editedRow.value = undefined;
	isPopupShown.value = true;
};

const edit = (row: CommunicationTimeoutRow) => {
	editedRow.value = row;
	isPopupShown.value = true;
};

const closePopup = () => {
	isPopupShown.value = false;
};

const saveItem = (item: CommunicationTimeout, name?: string) => {
	if (name) typeNames.value[item.typeId] = name;

	if (editedRow.value) {
		update(editedRow.value.typeId, item);
	} else {
		addItem(item);
	}
	closePopup();
};
</script>
