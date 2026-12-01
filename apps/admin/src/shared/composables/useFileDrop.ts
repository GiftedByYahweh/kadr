import { ref } from 'vue';

const FILES_TYPE = 'Files';

function hasFiles(event: DragEvent): boolean {
  const types = event.dataTransfer?.types ?? [];
  return types.includes(FILES_TYPE);
}

export function useFileDrop(onFiles: (files: File[]) => void) {
  const isOver = ref(false);
  let depth = 0;

  function onDragEnter(event: DragEvent) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    depth += 1;
    isOver.value = true;
  }

  function onDragOver(event: DragEvent) {
    if (hasFiles(event)) event.preventDefault();
  }

  function onDragLeave(event: DragEvent) {
    if (!hasFiles(event)) return;
    depth = Math.max(depth - 1, 0);
    if (depth === 0) isOver.value = false;
  }

  function onDrop(event: DragEvent) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    depth = 0;
    isOver.value = false;
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length > 0) onFiles(files);
  }

  return { isOver, onDragEnter, onDragOver, onDragLeave, onDrop };
}
