import { PasswordCategories } from '@webitel/ui-sdk/enums';
import { generatePassword } from '@webitel/ui-sdk/scripts';

export const generateDevicePassword = () =>
	generatePassword({
		length: 20,
		categories: [
			PasswordCategories.Lowercase,
			PasswordCategories.Uppercase,
			PasswordCategories.Digits,
		],
	});
