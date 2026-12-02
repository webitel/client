import { storeToRefs } from 'pinia';
import { computed } from 'vue';

import { useUserAccessControl } from '../../../../../app/composables/useUserAccessControl';
import { useUsersCardStore } from '../stores/card/usersCardStore';

/**
 * [Claude] User card inputs are locked without edit access or when the user
 * is deactivated. The status is read from the saved user, not from the draft:
 * a new user's status switch only fills the draft and must not lock the form.
 */
export const useDisableUserCardInput = (
	...accessControlArgs: Parameters<typeof useUserAccessControl>
) => {
	const { disableUserInput } = useUserAccessControl(...accessControlArgs);

	const usersCardStore = useUsersCardStore();
	const { originalItemInstance } = storeToRefs(usersCardStore);

	const disableUserCardInput = computed(
		() => disableUserInput.value || !!originalItemInstance.value?.deactivated,
	);

	return {
		disableUserCardInput,
	};
};
