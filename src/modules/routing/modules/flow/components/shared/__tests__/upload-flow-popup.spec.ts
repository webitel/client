import { flushPromises, mount, shallowMount } from '@vue/test-utils';
import { FlowsAPI } from '@webitel/api-services/api';
import { afterEach, describe, expect, it, vi } from 'vitest';

import UploadFlowPopup from '../upload-flow-popup.vue';

const CheckboxStub = {
	name: 'CheckboxStub',
	emits: [
		'update:selected',
	],
	template: '<div />',
};

const importFile = async (data: unknown) => {
	const wrapper = mount(UploadFlowPopup, {
		props: {
			file: null,
		},
		global: {
			components: {
				WtCheckbox: CheckboxStub,
				WtPopup: {
					template: '<div><slot name="main" /><slot name="actions" /></div>',
				},
			},
		},
	});
	await wrapper.setProps({
		file: {
			text: async () => JSON.stringify(data),
		} as File,
	});
	await flushPromises();
	return wrapper;
};

describe('UploadFlowPopup', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('renders a component', () => {
		const wrapper = shallowMount(UploadFlowPopup, {
			props: {
				file: new File([], '321'),
			},
		});
		expect(wrapper.isVisible()).toBe(true);
	});

	it('refuses a file with a non numeric id without any request', async () => {
		const get = vi.spyOn(FlowsAPI, 'get');

		const wrapper = await importFile({
			id: '../../calendars/1',
			name: 'x',
			schema: [],
		});

		expect(wrapper.text()).toContain('The file is not a valid flow');
		expect(get).not.toHaveBeenCalled();
	});

	it('shows which flow will be overwritten', async () => {
		vi.spyOn(FlowsAPI, 'get').mockResolvedValue({
			name: 'Target',
		} as never);
		const wrapper = await importFile({
			id: 5,
			name: 'x',
			schema: '[]',
		});

		wrapper.findComponent(CheckboxStub).vm.$emit('update:selected', false);
		await flushPromises();

		expect(wrapper.text()).toContain(
			'Flow "Target" (ID 5) will be overwritten',
		);
	});
});
