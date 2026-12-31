import { shallowMount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SettingsGeneralPassword from '../_internals/settings-general-password.vue';
import SettingsGeneral from '../settings-general.vue';

const hasSpecialGlobalActionAccess = vi.fn();

vi.mock('../../../../../userinfo/stores/userinfoStore', () => ({
	useUserinfoStore: () => ({
		hasSpecialGlobalActionAccess,
	}),
}));

describe('SettingsGeneral', () => {
	beforeEach(() => {
		hasSpecialGlobalActionAccess.mockReset();
	});

	it.each([
		true,
		false,
	])('shows the password section when allowed: %s', (isAllowed) => {
		hasSpecialGlobalActionAccess.mockReturnValue(isAllowed);

		const wrapper = shallowMount(SettingsGeneral);

		expect(wrapper.findComponent(SettingsGeneralPassword).exists()).toBe(
			isAllowed,
		);
	});
});
