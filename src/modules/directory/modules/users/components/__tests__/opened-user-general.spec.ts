import { shallowMount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import OpenedUserGeneral from '../opened-user-general.vue';

const hasSpecialGlobalActionAccess = vi.fn();

vi.mock('../../../../../userinfo/stores/userinfoStore', async () => {
	const { defineStore } = await import('pinia');
	const { ref } = await import('vue');
	const useStore = defineStore('userinfo', () => ({
		userId: ref('1'),
	}));
	return {
		useUserinfoStore: () =>
			Object.assign(useStore(), {
				hasSpecialGlobalActionAccess,
			}),
	};
});

const hasPasswordField = (id?: string) =>
	shallowMount(OpenedUserGeneral, {
		props: {
			modelValue: {
				id,
				devices: [],
			} as never,
		},
		global: {
			renderStubDefaultSlot: true,
		},
	})
		.html()
		.includes('<wt-password');

describe('OpenedUserGeneral password field', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
		hasSpecialGlobalActionAccess.mockReset();
	});

	it.each([
		[
			'an existing user with the right',
			'2',
			true,
			true,
		],
		[
			'an existing user without the right',
			'2',
			false,
			false,
		],
		[
			'a new user',
			undefined,
			false,
			true,
		],
	])('for %s', (_, id, isAllowed, isShown) => {
		hasSpecialGlobalActionAccess.mockReturnValue(isAllowed);

		expect(hasPasswordField(id)).toBe(isShown);
	});
});
