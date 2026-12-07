import { computed, onMounted, ref } from 'vue';

import { SettingsStorageKey } from '../enums/SettingsStorageKey';

export const useRingtone = () => {
	const isCustomRingtone = ref(false);
	const ringtone = ref('');
	const savedRingtone = ref<string | null>(null);

	const isRingtoneSaved = computed(
		() =>
			(!savedRingtone.value && !ringtone.value) ||
			savedRingtone.value === ringtone.value,
	);

	const toggleCustomRingtone = () => {
		isCustomRingtone.value = !isCustomRingtone.value;
		if (!isCustomRingtone.value) ringtone.value = '';
	};

	const selectRingtone = (value: string) => {
		ringtone.value = value;
	};

	const saveRingtone = () => {
		if (ringtone.value) {
			localStorage.setItem(SettingsStorageKey.Ringtone, ringtone.value);
		} else {
			localStorage.removeItem(SettingsStorageKey.Ringtone);
		}
		savedRingtone.value = localStorage.getItem(SettingsStorageKey.Ringtone);
	};

	const restoreRingtone = () => {
		const ringtoneName = localStorage.getItem(SettingsStorageKey.Ringtone);
		if (!ringtoneName) return;
		savedRingtone.value = ringtoneName;
		ringtone.value = ringtoneName;
		isCustomRingtone.value = true;
	};

	onMounted(restoreRingtone);

	return {
		isCustomRingtone,
		ringtone,
		isRingtoneSaved,
		toggleCustomRingtone,
		selectRingtone,
		saveRingtone,
	};
};
