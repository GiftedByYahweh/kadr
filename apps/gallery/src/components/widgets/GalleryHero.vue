<script setup lang="ts">
defineProps<{
  title: string;
  subtitle: string;
  coverUrl: string;
}>();
</script>

<template>
  <section class="hero" :style="{ backgroundImage: `url(${coverUrl})` }">
    <div class="hero__overlay">
      <h1 class="text-display text-italic motion-rise-in hero__title">
        {{ title }}
      </h1>
      <p class="text-upper motion-rise-in hero__date">{{ subtitle }}</p>
      <a
        class="hero__scroll motion-fade-in"
        href="#photos"
        aria-label="Дивитися фото"
      >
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
  display: grid;
  place-content: center;
  gap: var(--space-3);
  padding: var(--page-padding);
  text-align: center;
  background: var(--color-overlay);
  color: var(--color-inverse-text);
}

.hero__title {
  --motion-delay: 150ms;
}

.hero__date {
  --motion-delay: 500ms;
  font-size: 16px;
}

@media (min-width: 801px) {
  .hero__date {
    font-size: var(--font-size-lead);
  }
}

.hero__scroll {
  position: absolute;
  bottom: calc(var(--space-7) * 2.5);
  left: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: calc(var(--space-7) * 1.5);
  height: calc(var(--space-7) * 1.5);
  border: 1px solid var(--color-inverse-text);
  border-radius: 50%;
  color: var(--color-inverse-text);
  transform: translateX(-50%);
  --motion-delay: 1000ms;
  transition: opacity var(--duration-base) var(--ease);
}

@media (hover: hover) and (pointer: fine) {
  .hero__scroll:hover {
    opacity: var(--hover-dim);
  }
}
</style>
