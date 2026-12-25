<script setup lang="ts">
import IconDownload from '@/icons/IconDownload.vue'
import { usePwaInstall } from '@/composables/usePwaInstall'

const { showBanner, isIOS, install, dismiss } = usePwaInstall()
</script>

<template>
  <Transition name="slide-up">
    <div v-if="showBanner" class="install-banner">
      <div class="install-content">
        <IconDownload class="install-icon" />
        <div class="install-text">
          <span class="install-title">Install app</span>
          <span v-if="isIOS" class="install-hint">
            In Safari, tap Share (or ☰ <span class="hint-arrow">→</span> Share)
            <span class="hint-arrow">→</span> View More <span class="hint-arrow">→</span> Add to
            Home Screen.
          </span>
          <span v-else class="install-hint">Use it offline, no browser needed.</span>
        </div>
      </div>
      <div class="install-actions">
        <button v-if="!isIOS" class="btn-install" @click="install">Install</button>
        <button class="btn-dismiss" @click="dismiss" aria-label="Dismiss">✕</button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.install-banner {
  position: fixed;
  bottom: 1rem;
  left: 50%;
  translate: -50% 0;
  width: min(calc(100vw - 2rem), 420px);
  background: color-mix(in srgb, var(--bg-card) 92%, transparent);
  border: 1px solid var(--border-bright);
  border-radius: var(--radius-lg);
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  z-index: 90;
  backdrop-filter: blur(12px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.55);
}

.install-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.install-icon {
  font-size: 1.25rem;
  color: var(--text);
  flex-shrink: 0;
}

.install-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.install-title {
  font-family: 'Barlow Condensed', sans-serif;
  font-weight: 700;
  font-size: 1rem;
  color: var(--text);
  letter-spacing: 0.03em;
}

.install-hint {
  font-size: 0.75rem;
  color: var(--text-dim);
}

.hint-arrow {
  font-family: system-ui, sans-serif;
}

.install-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.btn-install {
  background: var(--accent);
  color: var(--accent-on);
  border: none;
  border-radius: var(--radius-sm);
  padding: 0.4rem 0.9rem;
  font-family: 'Barlow Condensed', sans-serif;
  font-weight: 700;
  font-size: 0.9rem;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition:
    background 0.15s var(--ease-out),
    box-shadow 0.15s var(--ease-out);
}

.btn-install:hover {
  box-shadow: 0 0 14px color-mix(in srgb, var(--accent) 35%, transparent);
}

.btn-install:hover {
  background: var(--accent-hover);
}

.btn-dismiss {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  background: transparent;
  border: 1px solid var(--border-bright);
  border-radius: var(--radius-sm);
  color: var(--text-dim);
  cursor: pointer;
  font-size: 0.95rem;
  padding: 0;
  line-height: 1;
  transition:
    color 0.15s,
    border-color 0.15s;
}

.btn-dismiss:hover {
  color: var(--text);
  border-color: var(--text-dim);
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition:
    opacity 0.25s var(--ease-out),
    translate 0.3s var(--ease-out);
}

.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  translate: -50% 1rem;
}
</style>
