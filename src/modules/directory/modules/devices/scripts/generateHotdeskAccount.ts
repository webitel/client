import { PasswordCategories } from '@webitel/ui-sdk/enums';
import { generatePassword } from '@webitel/ui-sdk/scripts';

/**
 * Generate a random hotdesk SIP account (`hot-` + charset).
 */
export const generateHotdeskAccount = (length = 7): string =>
	`hot-${generatePassword({
		length,
		categories: [
			PasswordCategories.Lowercase,
			PasswordCategories.Digits,
		],
	})}`;
