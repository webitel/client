<template>
  <wt-page-wrapper
    :actions-panel="isFiltersPanelShown"
    class="table-page"
  >
    <template #header>
      <wt-page-header
        :primary-disabled="!hasCreateAccess"
        :primary-action="create"
      >
        <wt-breadcrumb :path="path" />
      </wt-page-header>
    </template>

    <template #actions-panel>
      <users-filters-panel />
    </template>

    <template #main>
      <upload-popup
        v-if="csvFile"
        :file="csvFile"
        :import-runner="importCsv"
        @close="closeCSVPopup"
      />

      <delete-confirmation-popup
        :shown="isDeleteConfirmationPopup"
        :delete-count="deleteCount"
        :callback="deleteCallback"
        @close="closeDelete"
      />

      <confirmation-popup
        :confirm-color="ButtonColor.ERROR"
        :description="t('objects.directory.users.logout.endMultipleSessionsConfirmationText', {
          count: selected.length,
        })"
        :loading="isLoadingUsersLogout"
        :shown="isLogoutConfirmationPopup"
        :title="t('objects.directory.users.logout.endSessionConfirmation')"
        @close="isLogoutConfirmationPopup = false"
        @confirm="logoutUsers"
      />

      <section class="table-section">
        <header class="table-title">
          <h3 class="table-title__title">
            {{ t('objects.directory.users.allUsers') }}
          </h3>
          <wt-action-bar
            :include="[
              IconAction.REFRESH,
              IconAction.FILTERS,
              IconAction.DELETE,
              IconAction.UPLOAD,
              IconAction.LOGOUT,
            ]"
            :disabled:logout="!hasLogoutAccess || !selected.length"
            :disabled:delete="!hasDeleteAccess || !selected.length"
            @click:logout="isLogoutConfirmationPopup = true"
            @click:refresh="loadDataList"
            @click:filters="isFiltersPanelShown = !isFiltersPanelShown"
            @click:delete="
              askDeleteConfirmation({
                deleted: selected,
                callback: () => deleteEls(selected),
              })
            "
          >
            <template #filters="{ action, onClick }">
              <wt-badge>
                <wt-icon-action
                  :action="action"
                  @click="onClick"
                />
              </wt-badge>
            </template>
            <template #search-bar>
              <dynamic-filter-search
                :filters-manager="filtersManager"
                :is-filters-restoring="isFiltersRestoring"
                @filter:add="addFilter"
                @filter:update="updateFilter"
                @filter:delete="deleteFilter"
              />
            </template>
            <template #upload>
              <wt-upload-file-icon-btn
                :loading="isImporting"
                :disabled="!hasCreateAccess"
                accept=".csv"
                class="icon-action"
                @change="processCSV"
              />
            </template>
          </wt-action-bar>
        </header>

        <div class="table-section__table-wrapper">
          <wt-empty
            v-show="showEmpty"
            :image="imageEmpty"
            :text="textEmpty"
            :primary-action-text="primaryActionTextEmpty"
            :disabled-primary-action="!hasCreateAccess"
            @click:primary="create()"
          />

          <wt-loader v-show="isLoading" />

          <wt-table
            v-show="dataList.length && !isLoading"
            :data="dataList"
            :headers="shownHeaders"
            :selected="selected"
            reorderable-columns
            resizable-columns
            sortable
            @column-reorder="columnReorder"
            @column-resize="columnResize"
            @sort="updateSort"
            @update:selected="updateSelected"
          >
            <template #name="{ item }">
              <wt-item-link
                :link="{
                  name: `${RouteNames.Users}-card`,
                  params: { id: item.id },
                }"
              >
                {{ item.name }}
              </wt-item-link>
            </template>
            <template #status="{ item }">
              <user-status-chips :presence="item.presence" />
            </template>
            <template #userStatus="{ item }">
              {{ getUserStatusText(item.deactivated) }}
            </template>
            <template #username="{ item }">
              {{ item.username }}
            </template>
            <template #extensions="{ item }">
              {{ item.extension }}
            </template>
            <template #DnD="{ item }">
              <wt-switcher
                :disabled="!hasUpdateAccess"
                :model-value="isDnd(item)"
                @update:model-value="setDnd(item, $event)"
              />
            </template>
            <template #column-filter="scope">
              <users-column-filter v-bind="scope" />
            </template>
            <template #actions="{ item }">
              <wt-icon-action
                :disabled="!hasUpdateAccess"
                action="edit"
                @click="edit(item)"
              />
              <wt-icon-action
                :disabled="!hasDeleteAccess"
                action="delete"
                @click="
                  askDeleteConfirmation({
                    deleted: [item],
                    callback: () => deleteEls([item]),
                  })
                "
              />
            </template>
          </wt-table>

          <wt-pagination
            :next="next"
            :prev="page > 1"
            :size="size"
            debounce
            @change="updateSize"
            @next="updatePage(page + 1)"
            @prev="updatePage(page - 1)"
          />
        </div>
      </section>
    </template>
  </wt-page-wrapper>
</template>

<script setup lang="ts">
import { UsersAPI } from '@webitel/api-services/api';
import { UserPresenceStatus, UserStatus } from '@webitel/api-services/enums';
import type { ApiUser } from '@webitel/api-services/gen/models';
import {
	DynamicFilterSearchComponent as DynamicFilterSearch,
	FilterOption,
} from '@webitel/ui-datalist/filters';
import WtUploadFileIconBtn from '@webitel/ui-sdk/components/on-demand/wt-upload-file-icon-btn/wt-upload-file-icon-btn.vue';
import {
	type ImportRunner,
	useImportAction,
} from '@webitel/ui-sdk/composables';
import { ButtonColor, IconAction } from '@webitel/ui-sdk/enums';
import DeleteConfirmationPopup from '@webitel/ui-sdk/src/modules/DeleteConfirmationPopup/components/delete-confirmation-popup.vue';
import { useDeleteConfirmationPopup } from '@webitel/ui-sdk/src/modules/DeleteConfirmationPopup/composables/useDeleteConfirmationPopup';
import { useTableEmpty } from '@webitel/ui-sdk/src/modules/TableComponentModule/composables/useTableEmpty';
import { storeToRefs } from 'pinia';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import ConfirmationPopup from '../../../../../app/components/confirmation-popup.vue';
import { useUserAccessControl } from '../../../../../app/composables/useUserAccessControl';
import { RouteNames } from '../../../../../app/router/_internals/RouteNames.enum';
import { useUserinfoStore } from '../../../../userinfo/stores/userinfoStore';
import { defaultUserStatusFilter } from '../configs/filtersOptions';
import { useUsersDatalistStore } from '../stores/datalist/usersDatalistStore';
import UserStatusChips from './_internals/user-status-chips.vue';
import UploadPopup from './upload-users-popup.vue';
import UsersColumnFilter from './users-column-filter.vue';
import UsersFiltersPanel from './users-filters-panel.vue';

const { t } = useI18n();
const router = useRouter();
const { hasCreateAccess, hasUpdateAccess, hasDeleteAccess } =
	useUserAccessControl();

const userinfoStore = useUserinfoStore();
const { clearStorageNotifications } = userinfoStore;

const tableStore = useUsersDatalistStore();

const {
	dataList,
	selected,
	error,
	isLoading,
	page,
	size,
	next,
	shownHeaders,
	filtersManager,
	isFiltersRestoring,
} = storeToRefs(tableStore);

const {
	initialize,
	loadDataList,
	updateSelected,
	updatePage,
	updateSize,
	updateSort,
	columnResize,
	columnReorder,
	deleteEls,
	hasFilter,
	addFilter,
	updateFilter,
	deleteFilter,
} = tableStore;

const isFiltersPanelShown = ref(false);

const getUserStatusText = (isDeactivated?: boolean) =>
	t(
		`objects.userStatus.${isDeactivated ? UserStatus.Deactivated : UserStatus.Active}`,
	);

if (!hasFilter(FilterOption.UserStatus)) {
	addFilter(defaultUserStatusFilter());
}
initialize();

const {
	isVisible: isDeleteConfirmationPopup,
	deleteCount,
	deleteCallback,
	askDeleteConfirmation,
	closeDelete,
} = useDeleteConfirmationPopup();

const csvFile = ref<File | null>(null);
const isLogoutConfirmationPopup = ref(false);
const isLoadingUsersLogout = ref(false);

const hasLogoutAccess = computed(
	() => hasCreateAccess.value || hasUpdateAccess.value || hasDeleteAccess.value,
);

const path = computed(() => [
	{
		name: t('objects.directory.directory'),
	},
	{
		name: t('objects.user', 2),
		route: '/directory/users',
	},
]);

const create = () =>
	router.push({
		name: `${RouteNames.Users}-card`,
		params: {
			id: 'new',
		},
	});

const edit = (item: ApiUser) =>
	router.push({
		name: `${RouteNames.Users}-card`,
		params: {
			id: item.id,
		},
	});

const isDnd = (item: ApiUser) =>
	!!item.presence?.status?.includes(UserPresenceStatus.DND);

const setDnd = async (item: ApiUser, value: boolean) => {
	try {
		await UsersAPI.patchUserPresence({
			id: item.id,
			changes: {
				status: value ? 'dnd' : '',
			},
		});
	} finally {
		await loadDataList({
			withLoading: false,
		});
	}
};

const processCSV = (files: FileList | File[]) => {
	const file = files[0];
	if (file) csvFile.value = file;
};

const closeCSVPopup = () => {
	csvFile.value = null;
	loadDataList();
};

/* [Claude] the popup closes on "Save" and the import continues here, so the list is reloaded once it is done */
const { isImporting, runImport } = useImportAction();
const importCsv: ImportRunner = async (job, options) => {
	const succeeded = await runImport(job, options);
	// [Claude] reload only after success: offline it would just fail again with another error toast (WTEL-11052)
	if (succeeded) await loadDataList();
	return succeeded;
};

const logoutUsers = async () => {
	isLoadingUsersLogout.value = true;
	const selection = selected.value.map((user: ApiUser) => user.id);
	try {
		await UsersAPI.logoutMultipleUsers(selection);
		isLogoutConfirmationPopup.value = false;
		clearStorageNotifications(selection);
	} finally {
		// [Claude] reset even on a failed request, or the button spins forever
		isLoadingUsersLogout.value = false;
	}
	await loadDataList();
};

const {
	showEmpty,
	image: imageEmpty,
	text: textEmpty,
	primaryActionText: primaryActionTextEmpty,
} = useTableEmpty({
	dataList,
	error,
	filters: computed(() => filtersManager.value.getAllValues()),
	isLoading,
});
</script>
