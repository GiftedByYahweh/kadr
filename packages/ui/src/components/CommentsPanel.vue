<script setup lang="ts">
import { formatDateTime } from '@kadr/shared';
import { ref } from 'vue';

export interface PanelComment {
  id: string;
  text: string;
  createdAt: string;
}

defineProps<{
  comments: PanelComment[];
  maxLength: number;
  readonly?: boolean;
}>();

const emit = defineEmits<{
  add: [text: string];
  remove: [commentId: string];
  close: [];
}>();

const draft = ref('');

function submit() {
  const text = draft.value.trim();
  if (!text) return;
  emit('add', text);
  draft.value = '';
}
</script>

<template>
  <aside class="comments-panel" aria-label="Коментарі">
    <header class="comments-panel__header">
      <span class="comments-panel__title">Коментарі</span>
      <button
        class="icon-button"
        aria-label="Закрити коментарі"
        @click="emit('close')"
      >
        <span class="icon icon--s icon--close" />
      </button>
    </header>
    <ul v-if="comments.length" class="comments-panel__list">
      <li
        v-for="comment in comments"
        :key="comment.id"
        class="comments-panel__item"
      >
        <p class="comments-panel__text">{{ comment.text }}</p>
        <div class="comments-panel__meta">
          <time :datetime="comment.createdAt">
            {{ formatDateTime(comment.createdAt) }}
          </time>
          <button
            v-if="!readonly"
            class="icon-button comments-panel__remove"
            aria-label="Видалити коментар"
            title="Видалити коментар"
            @click="emit('remove', comment.id)"
          >
            <span class="icon icon--s icon--trash" />
          </button>
        </div>
      </li>
    </ul>
    <p v-else class="comments-panel__empty text-muted">Ще немає коментарів</p>
    <form
      v-if="!readonly"
      class="comments-panel__form"
      @submit.prevent="submit"
    >
      <input
        v-model="draft"
        class="comments-panel__input"
        placeholder="Коментар…"
        aria-label="Коментар"
        :maxlength="maxLength"
      />
      <button
        class="comments-panel__send"
        type="submit"
        aria-label="Надіслати коментар"
        :disabled="!draft.trim()"
      >
        <span class="icon icon--s icon--send" />
      </button>
    </form>
  </aside>
</template>
