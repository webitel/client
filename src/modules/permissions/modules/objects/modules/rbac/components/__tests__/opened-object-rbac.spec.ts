import { flushPromises, shallowMount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';

import OpenedObjectRbac from '../opened-object-rbac.vue';

const { getRbacList, patchRbac } = vi.hoisted(() => ({
	getRbacList: vi.fn(),
	patchRbac: vi.fn(),
}));

vi.mock('@webitel/api-services/api', async (importOriginal) => {
	const original =
		await importOriginal<typeof import('@webitel/api-services/api')>();
	return {
		...original,
		ObjectClassesAPI: {
			...original.ObjectClassesAPI,
			getRbacList,
			patchRbac,
		},
	};
});

const removeRow = async (rules: Record<string, string>) => {
	const item = {
		grantor: {
			id: '2',
			name: 'grantor',
		},
		grantee: {
			id: '3',
			name: 'grantee',
		},
		access: Object.fromEntries(
			[
				'x',
				'r',
				'w',
				'd',
			].map((ruleName) => [
				ruleName,
				{
					id: 1,
					rule: rules[ruleName] ?? '',
				},
			]),
		),
	};

	const wrapper = shallowMount(OpenedObjectRbac, {
		props: {
			parentId: '1',
			access: {
				read: true,
				create: true,
				update: true,
				delete: true,
			} as never,
		},
		global: {
			stubs: {
				'wt-table': defineComponent({
					setup:
						(_, { slots }) =>
						() =>
							h(
								'div',
								slots.actions?.({
									item,
								}),
							),
				}),
				'wt-icon-action': defineComponent({
					emits: [
						'click',
					],
					setup:
						(_, { emit }) =>
						() =>
							h('button', {
								onClick: () => emit('click'),
							}),
				}),
			},
		},
	});

	await wrapper.find('button').trigger('click');
	await flushPromises();
};

describe('OpenedObjectRbac row removal', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
		getRbacList.mockReset().mockResolvedValue({
			items: [],
			next: false,
		});
		patchRbac.mockReset().mockResolvedValue(undefined);
	});

	it.each([
		[
			{
				w: 'w',
			},
			'w',
		],
		[
			{
				r: 'r',
				w: 'ww',
				d: 'd',
			},
			'rwd',
		],
	])('takes back every right of a row with %o', async (rules, grants) => {
		await removeRow(rules);

		expect(patchRbac).toHaveBeenCalledExactlyOnceWith({
			parentId: '1',
			grantorId: 2,
			changes: [
				{
					grantee: 3,
					grants,
				},
			],
		});
	});

	it('sends nothing for a row without rights', async () => {
		await removeRow({});

		expect(patchRbac).not.toHaveBeenCalled();
	});
});
