import { storeToRefs } from 'pinia';
import { computed } from 'vue';

import { useUserAccessControl } from '../../../../../app/composables/useUserAccessControl';
import { useAgentsCardStore } from '../stores/card/agentsCardStore';

/**
 * [Claude] Agent card inputs are locked without edit access or when the
 * agent's user is deactivated. The status is read from the saved agent,
 * not from the draft, so every tab sees the same backend state.
 */
export const useDisableAgentCardInput = (
	...accessControlArgs: Parameters<typeof useUserAccessControl>
) => {
	const { disableUserInput } = useUserAccessControl(...accessControlArgs);

	const agentsCardStore = useAgentsCardStore();
	const { originalItemInstance } = storeToRefs(agentsCardStore);

	const disableAgentCardInput = computed(
		() =>
			disableUserInput.value || !!originalItemInstance.value?.userDeactivated,
	);

	return {
		disableAgentCardInput,
	};
};
