<script setup lang="ts">
import { formatDateTime } from '@kadr/shared';
import { ref } from 'vue';
import AppAlertDialog from './AppAlertDialog.vue';
import CommentEmojiPicker from './CommentEmojiPicker.vue';

export interface PanelComment {
  id: string;
  text: string;
  createdAt: string;
}

const props = defineProps<{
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
const panel = ref<HTMLElement | null>(null);
const pendingRemoveId = ref<string | null>(null);

function insertEmoji(emoji: string) {
  if (draft.value.length + emoji.length > props.maxLength) return;
  draft.value = `${draft.value}${emoji}`;
}

function submit() {
  const text = draft.value.trim();
  if (!text) return;
  emit('add', text);
  draft.value = '';
}

function requestRemove(commentId: string) {
  pendingRemoveId.value = commentId;
}

function confirmRemove() {
  if (pendingRemoveId.value === null) return;
  emit('remove', pendingRemoveId.value);
  pendingRemoveId.value = null;
}

function cancelRemove() {
  pendingRemoveId.value = null;
}
</script>

<template>
  <aside ref="panel" class="comments-panel" aria-label="Коментарі">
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
    <TransitionGroup
      v-if="comments.length"
      tag="ul"
      name="comment"
      class="comments-panel__list"
    >
      <li
        v-for="comment in comments"
        :key="comment.id"
        class="comments-panel__item"
      >
        <div class="comments-panel__body">
          <p class="comments-panel__text">{{ comment.text }}</p>
          <time class="comments-panel__meta" :datetime="comment.createdAt">
            {{ formatDateTime(comment.createdAt) }}
          </time>
        </div>
        <button
          v-if="!readonly"
          class="icon-button comments-panel__remove"
          aria-label="Видалити коментар"
          title="Видалити коментар"
          @click="requestRemove(comment.id)"
        >
          <span class="icon icon--s icon--close" />
        </button>
      </li>
    </TransitionGroup>
    <p v-else class="comments-panel__empty text-muted">Ще немає коментарів</p>
    <form
      v-if="!readonly"
      class="comments-panel__form"
      @submit.prevent="submit"
    >
      <div class="comments-panel__field">
        <input
          v-model="draft"
          class="comments-panel__input"
          placeholder="Коментар…"
          aria-label="Коментар"
          :maxlength="maxLength"
        />
        <CommentEmojiPicker @select="insertEmoji" />
      </div>
      <button
        class="comments-panel__send"
        type="submit"
        aria-label="Надіслати коментар"
        :disabled="!draft.trim()"
      >
        <span class="icon icon--s icon--send" />
      </button>
    </form>
    <AppAlertDialog
      v-if="pendingRemoveId !== null"
      :container="panel"
      title="Видалити коментар?"
      description="Коментар буде видалено без можливості відновити."
      confirm-label="Видалити"
      danger
      @confirm="confirmRemove"
      @close="cancelRemove"
    />
  </aside>
</template>
