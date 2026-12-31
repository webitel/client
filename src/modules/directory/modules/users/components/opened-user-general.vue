<template>
  <section class="opened-user-general">
    <header class="opened-card-header">
      <h3 class="opened-card-header__title">
        {{ t('objects.generalInfo') }}
      </h3>
    </header>
    <div class="opened-user-general__grid">
      <wt-card>
        <div class="opened-user-general__card-content">
          <wt-input-text
            v-model:model-value="modelValue.name"
            :disabled="disableUserCardInput"
            :label="t('objects.name')"
            :regle-validation="validationFields?.name"
            required
          />

          <wt-input-text
            v-model:model-value="modelValue.username"
            :disabled="disableUserCardInput"
            :label="t('objects.directory.users.login')"
            :regle-validation="validationFields?.username"
            required
          />

          <wt-password
            v-if="canSetPassword"
            v-model:model-value="modelValue.password"
            hide-hash
            :disabled="disableUserCardInput"
            :regle-validation="validationFields?.password"
            required
            :actions="[PasswordAction.Copy, PasswordAction.Generate]"
          />

          <wt-input-text
            v-model:model-value="modelValue.extension"
            :disabled="disableUserCardInput"
            :label="t('objects.directory.users.extensions')"
            :regle-validation="validationFields?.extension"
          />
        </div>
      </wt-card>

      <wt-card>
        <div class="opened-user-general__card-content">
          <wt-multi-select
            v-model:model-value="modelValue.roles"
            :disabled="disableUserCardInput || !hasRolesReadAccess"
            :label="t('objects.permissions.permissionsRole')"
            :search-method="loadRolesOptions"
          />

          <wt-multi-select
            v-model:model-value="modelValue.license"
            :disabled="disableUserCardInput"
            :label="t('objects.directory.license.license', 1)"
            :search-method="loadLicenseOptions"
          />

          <div>
            <wt-multi-select
              :disabled="isDevicesInputDisabled"
              :label="t('objects.directory.devices.devices', 2)"
              :model-value="modelValue.devices"
              :search-method="loadDevicesOptions"
              @update:model-value="setUserDevices"
            />
            <div class="opened-user-general__hint-link typo-body-2">
              <span>{{ t('objects.directory.users.deviceNotFound') }} </span>
              <wt-item-link
                v-if="hasDevicesCreateAccess"
                :link="{
                  name: `${RouteNames.Devices}-card`,
                  params: { id: 'new' },
                }"
                class="opened-user-general__hint-link-link typo-subtitle-2"
              >
                {{ t('objects.directory.users.createNewDevice') }}
              </wt-item-link>
            </div>
          </div>

          <wt-single-select
            v-model:model-value="modelValue.device"
            :disabled="isDevicesInputDisabled"
            :label="t('objects.directory.users.defaultDevice')"
            :options="modelValue.devices"
            data-key="id"
            @reset="modelValue.device = {}"
          />
        </div>
      </wt-card>

      <div class="opened-user-general__col">
        <wt-card>
          <div class="opened-user-general__card-content">
            <header class="opened-user-general__card-header">
              <wt-icon
                :color="IconColor.INFO"
                icon="generate"
              />
              <wt-label>
                {{ t('objects.directory.users.deviceGenerationTitle') }}
              </wt-label>
            </header>
            <p class="opened-user-general__card-description typo-subtitle-2">
              {{ t('objects.directory.users.deviceGeneration') }}
            </p>
            <wt-switcher
              :disabled="disableUserCardInput"
              :label="t('objects.directory.users.generateDevice')"
              :model-value="modelValue.generateDevice"
              controlled
              @update:model-value="toggleGenerateDevice"
            />
          </div>
        </wt-card>

        <wt-card>
          <div class="opened-user-general__card-content">
            <header class="opened-user-general__card-header">
              <wt-icon
                :color="IconColor.INFO"
                icon="shield-check"
              />
              <wt-label>
                {{ t('objects.directory.users.authorizationSecurity') }}
              </wt-label>
            </header>
            <p class="opened-user-general__card-description typo-subtitle-2">
              {{ t('objects.directory.users.mustChangePassword') }}
            </p>
            <wt-switcher
              v-model:model-value="modelValue.forcePasswordChange"
              :disabled="disableUserCardInput"
              :label="t('objects.directory.users.temporaryPassword')"
            />
          </div>
        </wt-card>

        <wt-card>
          <div class="opened-user-general__card-content">
            <header class="opened-user-general__card-header">
              <wt-icon
                :color="IconColor.INFO"
                icon="user"
              />
              <wt-label>
                {{ t('objects.userStatus.userStatus') }}
              </wt-label>
            </header>
            <p class="opened-user-general__card-description typo-subtitle-2">
              {{ t('objects.directory.users.userStatusHint') }}
            </p>
            <wt-switcher
              :disabled="disableUserStatusInput"
              :label="userStatusView.label"
              :model-value="!modelValue.deactivated"
              controlled
              @update:model-value="toggleUserStatus"
            />
          </div>
        </wt-card>

      </div>

      <wt-card>
        <logout-action
          :id="modelValue.id"
          :disabled="!isActiveLogout"
          wide
        />
      </wt-card>

      <wt-card v-if="isDisplayQRCode">
        <qrcode-two-factor-auth :url="modelValue.totpUrl" />
      </wt-card>
    </div>

    <confirmation-popup
      :description="t('objects.directory.users.generateDeviceConfirmation')"
      :shown="isReplaceConfirmShown"
      :title="t('objects.directory.users.deviceGenerationConfirmTitle')"
      @close="isReplaceConfirmShown = false"
      @confirm="confirmReplaceDevices"
    />

    <confirmation-popup
      v-bind="userStatusView.confirmation"
      :loading="isUserStatusSaving"
      :shown="isUserStatusConfirmShown"
      @close="isUserStatusConfirmShown = false"
      @confirm="confirmUserStatusChange"
    />
  </section>
</template>

<script setup lang="ts">
import {
	DevicesAPI,
	LicenseAPI,
	RolesAPI,
	UsersAPI,
} from '@webitel/api-services/api';
import { UserStatus } from '@webitel/api-services/enums';
import type { ApiLicenseV1 } from '@webitel/api-services/gen/models';
import type { UserCard } from '@webitel/api-services/validations';
import type { CardValidationFields } from '@webitel/ui-datalist/card';
import {
	ButtonColor,
	IconColor,
	PasswordAction,
	WtObject,
} from '@webitel/ui-sdk/enums';
import { SpecialGlobalAction } from '@webitel/ui-sdk/modules/Userinfo';
import { isEqual } from 'lodash-es';
import { storeToRefs } from 'pinia';
import { computed, ref, toRaw } from 'vue';
import { useI18n } from 'vue-i18n';
import ConfirmationPopup from '../../../../../app/components/confirmation-popup.vue';
import LogoutAction from '../../../../../app/components/logout-action.vue';
import { useUserAccessControl } from '../../../../../app/composables/useUserAccessControl';
import { RouteNames } from '../../../../../app/router/_internals/RouteNames.enum';
import { useUserinfoStore } from '../../../../userinfo/stores/userinfoStore';
import { useDisableUserCardInput } from '../composables/useDisableUserCardInput';
import { useUsersCardStore } from '../stores/card/usersCardStore';
import QrcodeTwoFactorAuth from './_internals/qrcode-two-factor-auth.vue';

const modelValue = defineModel<UserCard>({
	required: true,
});

defineProps<{
	validationFields?: CardValidationFields<UserCard>;
}>();

const { t } = useI18n();

const userinfoStore = useUserinfoStore();
const { userId } = storeToRefs(userinfoStore);
const { hasSpecialGlobalActionAccess } = userinfoStore;

const { disableUserInput, hasCreateAccess, hasUpdateAccess, hasDeleteAccess } =
	useUserAccessControl(WtObject.User);
const {
	hasReadAccess: hasDevicesReadAccess,
	hasCreateAccess: hasDevicesCreateAccess,
} = useUserAccessControl(WtObject.Device);
const { hasReadAccess: hasRolesReadAccess } = useUserAccessControl(
	WtObject.Role,
);

const usersCardStore = useUsersCardStore();
const { originalItemInstance } = storeToRefs(usersCardStore);

const { disableUserCardInput } = useDisableUserCardInput(WtObject.User);

const disableUserStatusInput = computed(
	() =>
		disableUserInput.value ||
		(!!modelValue.value.id &&
			String(userId.value) === String(modelValue.value.id)),
);

const isReplaceConfirmShown = ref(false);
const isUserStatusConfirmShown = ref(false);
const isUserStatusSaving = ref(false);

const userStatusView = computed(() =>
	modelValue.value.deactivated
		? {
				label: t(`objects.userStatus.${UserStatus.Deactivated}`),
				confirmation: {
					title: t('objects.directory.users.confirmActivationTitle'),
					description: t('objects.directory.users.confirmActivation'),
					confirmColor: ButtonColor.PRIMARY,
				},
			}
		: {
				label: t(`objects.userStatus.${UserStatus.Active}`),
				confirmation: {
					title: t('objects.directory.users.confirmDeactivationTitle'),
					description: t('objects.directory.users.confirmDeactivation'),
					confirmColor: ButtonColor.ERROR,
				},
			},
);

const hasChangePasswordAccess = computed(() =>
	hasSpecialGlobalActionAccess(SpecialGlobalAction.ChangeUserPassword),
);

const canSetPassword = computed(
	() => !modelValue.value.id || hasChangePasswordAccess.value,
);

const isDisplayQRCode = computed(
	() => hasChangePasswordAccess.value && !!modelValue.value.totpUrl,
);

const isActiveLogout = computed(
	() =>
		!!modelValue.value.id &&
		(hasCreateAccess.value || hasUpdateAccess.value || hasDeleteAccess.value),
);

const isDevicesInputDisabled = computed(
	() =>
		disableUserCardInput.value ||
		!!modelValue.value.generateDevice ||
		!hasDevicesReadAccess.value,
);

const loadRolesOptions = (params: Record<string, unknown>) => {
	if (!hasRolesReadAccess.value) {
		return {
			items: [],
		};
	}

	return RolesAPI.getLookup({
		...params,
		fields: [
			'id',
			'name',
		],
	});
};

const loadLicenseOptions = async (params: Record<string, unknown>) => {
	const response = await LicenseAPI.getList({
		...params,
		fields: [
			'product',
			'id',
		],
	});
	return {
		...response,
		items: response.items.map(({ name, product, id }: ApiLicenseV1) => ({
			name: name || product,
			id,
		})),
	};
};

const loadDevicesOptions = async (params: Record<string, unknown>) => {
	if (!hasDevicesReadAccess.value) {
		return {
			items: [],
		};
	}

	const response = await DevicesAPI.getLookup({
		...params,
		fields: [
			'id',
			'name',
			'hotdesk',
		],
	});
	return {
		...response,
		items: response.items.filter(
			(item: { hotdesk?: boolean }) => !item.hotdesk,
		),
	};
};

const hasAssignedDevices = computed(
	() => !!modelValue.value.device?.id || !!modelValue.value.devices?.length,
);

const setUserDevices = (devices: UserCard['devices']) => {
	modelValue.value.devices = devices;

	const defaultDeviceId = modelValue.value.device?.id;
	if (
		defaultDeviceId &&
		!devices?.some((device) => device.id === defaultDeviceId)
	) {
		modelValue.value.device = {};
	}
};

const toggleGenerateDevice = (value: boolean) => {
	if (value && hasAssignedDevices.value) {
		isReplaceConfirmShown.value = true;
		return;
	}

	modelValue.value.generateDevice = value;
};

const toggleUserStatus = (isActive: boolean) => {
	if (!modelValue.value.id) {
		modelValue.value.deactivated = !isActive;
		return;
	}

	isUserStatusConfirmShown.value = true;
};

/**
 * [Claude] Applies the saved status to the card without reloading it,
 * so unsaved edits in other fields are kept.
 */
const applyUserStatus = (deactivated: boolean) => {
	const hasUnsavedEdits = !isEqual(
		toRaw(modelValue.value),
		toRaw(originalItemInstance.value),
	);

	if (!hasUnsavedEdits) {
		// [Claude] a new original object is copied into the draft, and the card stays clean.
		// [Claude] Spread the raw object: nested reactive proxies make the store's structuredClone throw
		originalItemInstance.value = {
			...toRaw(originalItemInstance.value),
			deactivated,
		};
		return;
	}

	// [Claude] in place: a new original object would overwrite the draft and drop the edits
	(originalItemInstance.value as UserCard).deactivated = deactivated;
	modelValue.value.deactivated = deactivated;
};

const confirmUserStatusChange = async () => {
	const deactivated = !modelValue.value.deactivated;
	isUserStatusSaving.value = true;
	try {
		await UsersAPI.setUserDeactivated({
			id: modelValue.value.id,
			deactivated,
		});
		applyUserStatus(deactivated);
	} finally {
		isUserStatusSaving.value = false;
		isUserStatusConfirmShown.value = false;
	}
};

const confirmReplaceDevices = () => {
	modelValue.value.device = {};
	modelValue.value.devices = [];
	modelValue.value.generateDevice = true;
	isReplaceConfirmShown.value = false;
};
</script>

<style
  lang="scss"
  scoped
>
@use '@webitel/styleguide/viewport-breakpoints' as *;

.opened-user-general__grid {
  display: grid;
  grid-template-columns: 1.5fr 1.5fr 1fr;
  grid-column-gap: 20px;
  grid-row-gap: var(--spacing-sm);
  align-items: start;
}

.opened-user-general__col {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  grid-row: span 2;
}

.opened-user-general__card-content {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.opened-user-general__card-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.opened-user-general__card-description {
  margin: 0;
}

@media (max-width: $viewport-sm) {
  .opened-user-general__grid {
    grid-template-columns: 1.5fr 1fr;
  }

  .opened-user-general__grid > :nth-child(3) {
    grid-column: 2;
    grid-row: 1 / span 3;
  }
}

@media (max-width: $viewport-xs) {
  .opened-user-general__grid {
    grid-template-columns: 1fr;
  }

  .opened-user-general__grid > :nth-child(3) {
    grid-column: auto;
    grid-row: auto;
  }
}

.opened-user-general__hint-link {
  display: flex;
  align-items: center;
  gap: var(--spacing-2xs);
  padding: var(--spacing-2xs) var(--spacing-xs);
}

.opened-user-general__hint-link-link {
  --wt-item-link-text-color: var(--info-color);
}
</style>
