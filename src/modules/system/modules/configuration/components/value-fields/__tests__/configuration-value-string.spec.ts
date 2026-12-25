import { shallowMount } from '@vue/test-utils';
import { EngineSystemSettingName } from '@webitel/api-services/gen/models';
import { describe, expect, it } from 'vitest';

import { getParameterDescriptor } from '../../../utils/parameterDescriptors';
import ConfigurationValueString from '../configuration-value-string.vue';

const render = (name: EngineSystemSettingName) =>
	shallowMount(ConfigurationValueString, {
		props: {
			descriptor: getParameterDescriptor(name),
		},
	}).html();

describe('ConfigurationValueString', () => {
	it('uses a password input for the default password', () => {
		expect(render(EngineSystemSettingName.DefaultPassword)).toContain(
			'<wt-password',
		);
	});

	it('uses a text input for an ordinary value', () => {
		expect(render(EngineSystemSettingName.PasswordRegExp)).toContain(
			'<wt-input-text',
		);
	});
});
