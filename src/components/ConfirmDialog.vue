<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

defineProps<{ title: string; message: string }>()
const emit = defineEmits<{ confirm: []; cancel: [] }>()

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('cancel')
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('cancel')">
    <div class="dialog" role="alertdialog" aria-modal="true" :aria-label="title">
      <h2 class="dialog-title">{{ title }}</h2>
      <p class="dialog-message">{{ message }}</p>
      <div class="dialog-actions">
        <button class="btn btn--ghost" autofocus @click="emit('cancel')">Cancel</button>
        <button class="btn btn--danger" @click="emit('confirm')">Delete</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
}

.dialog {
  width: 100%;
  max-width: 380px;
  background: var(--bg-sheet);
  border: 1px solid var(--border-bright);
  border-top: 3px solid var(--accent-red);
  border-radius: var(--radius-md);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
}

.dialog-title {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text);
  margin: 0;
  line-height: 1.1;
}

.dialog-message {
  font-size: 0.85rem;
  color: var(--text-dim);
  margin: 0;
}

.dialog-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.btn {
  flex: 1;
  padding: 0.7rem 1rem;
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  transition:
    background 0.18s var(--ease-out),
    color 0.18s var(--ease-out),
    border-color 0.18s var(--ease-out),
    box-shadow 0.18s var(--ease-out),
    transform 0.15s var(--ease-out);
}

.btn--ghost {
  background: transparent;
  border-color: var(--border-bright);
  color: var(--text-dim);
}

.btn--ghost:hover {
  border-color: var(--text-dim);
  color: var(--text);
}

.btn--danger {
  background: var(--accent-red);
  border-color: var(--accent-red);
  color: #fff;
  font-weight: 800;
}

.btn--danger:hover {
  box-shadow: 0 0 14px color-mix(in srgb, var(--accent-red) 45%, transparent);
}

/* Modal transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.22s var(--ease-out);
}

.modal-enter-active .dialog,
.modal-leave-active .dialog {
  transition:
    transform 0.26s var(--ease-out),
    opacity 0.2s var(--ease-out);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .dialog,
.modal-leave-to .dialog {
  opacity: 0;
  transform: translateY(8px) scale(0.95);
}
</style>
