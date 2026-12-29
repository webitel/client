import { flushPromises, shallowMount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import Popup from '../opened-queue-communication-timeouts-popup.vue';

const mountPopup = async (item?: {
	typeId: number;
	timeout: number;
	name: string;
}) => {
	const wrapper = shallowMount(Popup, {
		props: {
			shown: false,
			item,
			takenTypeIds: [],
		},
		global: {
			stubs: {
				'wt-popup': {
					template: '<div><slot name="main" /><slot name="actions" /></div>',
				},
				'wt-single-select': true,
				'wt-input-number': true,
				'wt-button': {
					template: '<button><slot /></button>',
				},
			},
		},
	});
	await wrapper.setProps({
		shown: true,
	});
	await flushPromises();
	return wrapper;
};

const save = async (wrapper: Awaited<ReturnType<typeof mountPopup>>) => {
	await wrapper.find('form').trigger('submit');
	await flushPromises();
};

describe('communication timeout popup', () => {
	it('does not save empty fields', async () => {
		const wrapper = await mountPopup();

		await save(wrapper);

		expect(wrapper.emitted('save')).toBeUndefined();
	});

	it('saves the edited row', async () => {
		const wrapper = await mountPopup({
			typeId: 2,
			timeout: 30,
			name: 'Email',
		});

		await save(wrapper);

		expect(wrapper.emitted('save')).toEqual([
			[
				{
					typeId: 2,
					timeout: 30,
				},
				'Email',
			],
		]);
	});

	it('does not save a timeout out of range', async () => {
		const wrapper = await mountPopup({
			typeId: 2,
			timeout: 3601,
			name: 'Email',
		});

		await save(wrapper);

		expect(wrapper.emitted('save')).toBeUndefined();
	});
});
