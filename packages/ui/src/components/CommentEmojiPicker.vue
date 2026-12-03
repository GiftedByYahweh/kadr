<script setup lang="ts">
import { PopoverContent, PopoverRoot, PopoverTrigger } from 'reka-ui';

const QUICK_EMOJIS = [
  '🙏',
  '❤️',
  '😍',
  '🔥',
  '👍',
  '😊',
  '👏',
  '😂',
  '🤔',
] as const;

const POPOVER_OFFSET = 8;

const emit = defineEmits<{ select: [emoji: string] }>();

function select(emoji: string) {
  emit('select', emoji);
}
</script>

<template>
  <div class="emoji-picker">
    <PopoverRoot>
      <PopoverTrigger class="emoji-picker__toggle" aria-label="Смайлики">
        <span class="icon icon--s icon--smile" />
      </PopoverTrigger>
      <PopoverContent
        class="emoji-picker__panel"
        side="top"
        align="start"
        :side-offset="POPOVER_OFFSET"
      >
        <button
          v-for="emoji in QUICK_EMOJIS"
          :key="emoji"
          type="button"
          class="emoji-picker__emoji"
          @click="select(emoji)"
        >
          {{ emoji }}
        </button>
      </PopoverContent>
    </PopoverRoot>
  </div>
</template>
