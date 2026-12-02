<script setup lang="ts" generic="T extends string">
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui';

const { items, label } = defineProps<{
  items: { value: T; label: string; count: string; icon?: string }[];
  label: string;
}>();

const model = defineModel<T>({ required: true });

function select(value: unknown) {
  const item = items.find((candidate) => candidate.value === value);
  if (item) model.value = item.value;
}
</script>

<template>
  <ToggleGroupRoot
    type="single"
    class="toggle-tabs"
    :aria-label="label"
    :model-value="model"
    @update:model-value="select"
  >
    <ToggleGroupItem
      v-for="item in items"
      :key="item.value"
      class="toggle-tabs__item"
      :value="item.value"
      :aria-label="`${item.label}: ${item.count}`"
    >
      <span v-if="item.icon" class="icon icon--s" :class="item.icon" />
      <span class="toggle-tabs__label">{{ item.label }}</span>
      <span class="toggle-tabs__count">{{ item.count }}</span>
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>
