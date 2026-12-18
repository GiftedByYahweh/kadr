<script setup lang="ts">
import { AppEmptyState } from '@kadr/ui';
import { onMounted } from 'vue';
import GalleryGrid from '../components/widgets/GalleryGrid.vue';
import GalleryHero from '../components/widgets/GalleryHero.vue';
import GalleryToolbar from '../components/widgets/GalleryToolbar.vue';
import GalleryViewer from '../components/widgets/GalleryViewer.vue';
import { useGallery } from '../composables/useGallery.ts';

const { gallery, loadError, load } = useGallery();

onMounted(load);
</script>

<template>
  <template v-if="gallery">
    <GalleryHero :title="gallery.title" :cover-url="gallery.coverUrl" />
    <GalleryToolbar id="photos" />
    <main class="page page--wide">
      <GalleryGrid />
    </main>
    <GalleryViewer />
  </template>
  <main v-else-if="loadError" class="page">
    <AppEmptyState :title="loadError" />
  </main>
</template>
