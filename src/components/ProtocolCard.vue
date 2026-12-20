<script setup lang="ts">
import { computed } from 'vue'
import type { Protocol } from '@/types/protocol'
import IconEdit from '@/icons/IconEdit.vue'
import IconTrash from '@/icons/IconTrash.vue'
import IconChevronRight from '@/icons/IconChevronRight.vue'

const props = defineProps<{ protocol: Protocol }>()
const emit = defineEmits<{ delete: [id: string]; select: []; edit: [protocol: Protocol] }>()

const COLORS = ['#1aff7a', '#ff7a1a', '#ff3a5c', '#00c8ff', '#c084fc', '#ffd700']

function intervalColor(index: number) {
  return COLORS[index % COLORS.length]
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  if (m === 0) return `${s}s`
  return s > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${m}:00`
}

const intervalSum = computed(() => props.protocol.intervals.reduce((acc, i) => acc + i.duration, 0))

const totalDuration = computed(() => {
  const { prepTime, sets, restBetweenSets } = props.protocol
  return prepTime + sets * intervalSum.value + (sets - 1) * restBetweenSets
})

const cycleTotal = computed(() => intervalSum.value + props.protocol.restBetweenSets)
</script>

<template>
  <article class="card" :style="{ '--card-accent': intervalColor(0) }" @click="emit('select')">
    <div class="card-top">
      <div class="card-header">
        <h2 class="card-name">{{ protocol.name }}</h2>
        <span class="card-total">{{ formatTime(totalDuration) }}</span>
      </div>
      <p class="card-desc">{{ protocol.description }}</p>
    </div>

    <div class="card-bars">
      <div
        v-for="(interval, i) in protocol.intervals"
        :key="i"
        class="card-bar"
        :style="{ flex: interval.duration, background: intervalColor(i) }"
        :title="`${interval.label}: ${formatTime(interval.duration)}`"
      />
      <div
        v-if="protocol.restBetweenSets > 0"
        class="card-bar card-bar--rest"
        :style="{ flex: protocol.restBetweenSets }"
        :title="`Rest: ${formatTime(protocol.restBetweenSets)}`"
      />
    </div>

    <div class="card-intervals">
      <div v-for="(interval, i) in protocol.intervals" :key="i" class="card-interval-row">
        <span class="card-interval-dot" :style="{ background: intervalColor(i) }" />
        <span class="card-interval-label">{{ interval.label }}</span>
        <span class="card-interval-duration">{{ formatTime(interval.duration) }}</span>
      </div>
      <div v-if="protocol.restBetweenSets > 0" class="card-interval-row card-interval-row--rest">
        <span class="card-interval-dot card-interval-dot--rest" />
        <span class="card-interval-label">Rest between sets</span>
        <span class="card-interval-duration">{{ formatTime(protocol.restBetweenSets) }}</span>
      </div>
    </div>

    <footer class="card-footer">
      <span class="card-stat"> <strong>{{ protocol.sets }}</strong> sets </span>
      <span class="card-sep">·</span>
      <span class="card-stat"> <strong>{{ formatTime(protocol.prepTime) }}</strong> prep </span>
      <span class="card-sep">·</span>
      <span class="card-stat"> <strong>{{ formatTime(cycleTotal) }}</strong> /set </span>
    </footer>

    <div class="card-actions" @click.stop>
      <button
        type="button"
        class="card-action card-open"
        :aria-label="`Open ${protocol.name} timer`"
        @click="emit('select')"
      >
        <IconChevronRight />
        OPEN
      </button>
      <button
        type="button"
        class="card-action card-edit"
        :aria-label="`Edit ${protocol.name}`"
        @click="emit('edit', props.protocol)"
      >
        <IconEdit />
        EDIT
      </button>
      <button
        type="button"
        class="card-action card-delete"
        :aria-label="`Delete ${protocol.name}`"
        @click="emit('delete', props.protocol.id)"
      >
        <IconTrash />
        DELETE
      </button>
    </div>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-left: 3px solid var(--card-accent, var(--accent));
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  transition:
    border-color 0.22s var(--ease-out),
    box-shadow 0.22s var(--ease-out),
    transform 0.22s var(--ease-out),
    background 0.22s var(--ease-out);
  cursor: pointer;
  animation: card-in 0.4s var(--ease-out) both;
  animation-delay: var(--stagger, 0ms);
}

@keyframes card-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card:hover {
  background: color-mix(in srgb, var(--card-accent, var(--accent)) 3%, var(--bg-card));
  border-color: var(--card-accent, var(--accent));
  box-shadow: 0 12px 32px -12px
    color-mix(in srgb, var(--card-accent, var(--accent)) 35%, transparent);
  transform: translateY(-2px);
}

.card:active {
  transform: translateY(0);
}

.card-top {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-top: 0.7rem;
  border-top: 1px solid var(--border);
}

.card-action {
  flex: 1;
  min-height: 2.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.5rem 0.65rem;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  line-height: 1.4;
  color: var(--text-dim);
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--border-bright);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition:
    color 0.18s var(--ease-out),
    border-color 0.18s var(--ease-out),
    background 0.18s var(--ease-out),
    transform 0.15s var(--ease-out);
}

.card-action svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.card-action:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

.card-open {
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 8%, transparent);
  border-color: color-mix(in srgb, var(--accent) 35%, transparent);
}

.card-open:hover {
  color: var(--accent-on);
  background: var(--accent);
  border-color: var(--accent);
}

.card-edit:hover {
  color: var(--accent-blue);
  border-color: var(--accent-blue);
  background: color-mix(in srgb, var(--accent-blue) 8%, transparent);
}

.card-delete:hover {
  color: var(--accent-red);
  border-color: var(--accent-red);
  background: color-mix(in srgb, var(--accent-red) 8%, transparent);
}

.card-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
}

.card-name {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--text);
  text-transform: uppercase;
  line-height: 1.1;
  margin: 0;
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-total {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--card-accent, var(--accent));
  flex-shrink: 0;
  white-space: nowrap;
  line-height: 1.1;
  letter-spacing: 0.02em;
}

.card-desc {
  font-size: 0.75rem;
  color: var(--text-muted);
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-bars {
  display: flex;
  height: 4px;
  gap: 2px;
  border-radius: 2px;
  overflow: hidden;
  transition: transform 0.22s var(--ease-out);
  transform-origin: left center;
}

.card:hover .card-bars {
  transform: scaleY(1.5);
}

.card-bar {
  height: 100%;
  border-radius: 1px;
  opacity: 0.8;
}

.card-bar--rest {
  background: var(--text-muted) !important;
  opacity: 0.3;
}

.card-intervals {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.card-interval-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.card-interval-row--rest {
  opacity: 0.5;
}

.card-interval-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.card-interval-dot--rest {
  background: var(--text-muted) !important;
}

.card-interval-label {
  font-size: 0.78rem;
  color: var(--text-dim);
  flex: 1;
  letter-spacing: 0.01em;
}

.card-interval-duration {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.75rem;
  color: var(--text-dim);
  font-weight: 500;
}

.card-footer {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid var(--border);
}

.card-stat {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.7rem;
  color: var(--text-muted);
  letter-spacing: 0.04em;
}

.card-stat strong {
  color: var(--text-dim);
  font-weight: 600;
}

.card-sep {
  color: var(--text-muted);
  font-size: 0.65rem;
}
</style>
