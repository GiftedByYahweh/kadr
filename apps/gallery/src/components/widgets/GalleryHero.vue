<script setup lang="ts">
import { computed } from 'vue';

const MARQUEE_REPEATS = 4;

const { title, subtitle } = defineProps<{
  title: string;
  subtitle: string;
  coverUrl: string;
}>();

const phrases = computed(() =>
  Array.from({ length: MARQUEE_REPEATS }, () => `${title} / ${subtitle} /`),
);
</script>

<template>
  <section class="hero" :style="{ backgroundImage: `url(${coverUrl})` }">
    <div class="hero__overlay">
      <h1 class="visually-hidden">{{ title }}, {{ subtitle }}</h1>
      <div class="hero__marquee" aria-hidden="true">
        <div class="hero__track">
          <span
            v-for="(phrase, index) in [...phrases, ...phrases]"
            :key="index"
            class="hero__phrase"
          >
            {{ phrase }}
          </span>
        </div>
      </div>
      <a class="hero__scroll" href="#photos" aria-label="Дивитися фото">
        <span class="icon icon--chevron-down" />
      </a>
    </div>
  </section>
</template>

<style scoped>
.hero {
  height: 100vh;
  background-position: center;
  background-size: cover;
}

.hero__overlay {
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding-bottom: calc(var(--space-7) * 3);
  overflow: hidden;
  background: var(--color-overlay);
  color: var(--color-inverse-text);
}

.hero__marquee {
  overflow: hidden;
}

.hero__track {
  display: flex;
  width: max-content;
  animation: hero-marquee var(--duration-marquee) linear infinite;
}

.hero__phrase {
  padding-right: 0.3em;
  font-size: var(--font-size-hero);
  font-weight: 400;
  line-height: 1;
  text-transform: uppercase;
  white-space: nowrap;
}

.hero__scroll {
  position: absolute;
  bottom: var(--space-6);
  left: 50%;
  display: inline-flex;
  padding: var(--space-2);
  transform: translateX(-50%);
  transition: opacity var(--duration-base) var(--ease);
}

@media (hover: hover) and (pointer: fine) {
  .hero__scroll:hover {
    opacity: var(--hover-dim);
  }
}

@keyframes hero-marquee {
  to {
    transform: translateX(-50%);
  }
}
</style>
