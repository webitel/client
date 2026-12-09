<template>
  <wt-popup
    size="sm"
    @close="emit('close')"
  >
    <template #title>
      {{ props.title }}
    </template>
    <template #main>
      <section>
        <wt-table
          :data="props.dataList"
          :grid-actions="false"
          :headers="tableHeaders"
          :selectable="false"
        >
          <template #name="{ item }">
            <wt-item-link
              v-if="item.id && props.routeName"
              :link="{
                name: `${props.routeName}-card`,
                params: { id: item.id },
              }"
              target="_blank"
            >
              {{ item.name }}
            </wt-item-link>
            <span v-else>
              {{ item.name }}
            </span>
          </template>
        </wt-table>
      </section>
    </template>
  </wt-popup>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

interface Props {
	title?: string;
	// no index signature: the rows are generated api models, which have none
	dataList?: Array<{
		id?: string | number;
		name?: string;
	}>;
	headers?: Array<{
		value: string;
		text: string;
	}>;
	routeName?: string;
}

const props = withDefaults(defineProps<Props>(), {
	title: '',
	dataList: () => [],
	headers: null,
	routeName: null,
});

const emit = defineEmits<{
	close: [];
}>();

const { t } = useI18n();

const tableHeaders = computed(() => {
	const defaultHeaders = [
		{
			value: 'name',
			text: t('reusable.name'),
		},
	];
	return props.headers || defaultHeaders;
});
</script>
