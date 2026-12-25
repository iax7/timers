<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProtocolsStore, parseProtocols } from '@/stores/protocols'
import { useAudioThemeStore } from '@/stores/audioTheme'
import { usePwaInstall } from '@/composables/usePwaInstall'
import { useAudio } from '@/audio/useAudio'
import { themes } from '@/audio/themes'
import IconChevronLeft from '@/icons/IconChevronLeft.vue'
import IconCopy from '@/icons/IconCopy.vue'
import IconCheck from '@/icons/IconCheck.vue'
import IconDownload from '@/icons/IconDownload.vue'
import IconDatabase from '@/icons/IconDatabase.vue'
import IconSound from '@/icons/IconSound.vue'
import IconInfo from '@/icons/IconInfo.vue'
import IconHeart from '@/icons/IconHeart.vue'
import IconGithub from '@/icons/IconGithub.vue'
import IconExternal from '@/icons/IconExternal.vue'

const DATA_KEY = 'interval-timer-data'
const URL_KEY = 'interval-timer-data-url'
const DPASTE_API = 'https://dpaste.com/api/v2/'

const router = useRouter()
const store = useProtocolsStore()
const audioTheme = useAudioThemeStore()
const audio = useAudio(() => audioTheme.currentTheme)
const isDev = import.meta.env.DEV
const {
  isInstalled: pwaInstalled,
  isIOS: pwaIsIOS,
  canPrompt: pwaCanPrompt,
  install: installPwa,
} = usePwaInstall()

function selectTheme(id: string) {
  audioTheme.setTheme(id)
  audio.init()
  audio.phaseChange()
}

function previewBeep() {
  audio.init()
  audio.countdownBeep()
}

function previewPhase() {
  audio.init()
  audio.phaseChange()
}

function previewComplete() {
  audio.init()
  audio.workoutComplete()
}

onUnmounted(() => audio.close())

const savedUrl = ref<string | null>(null)
const backupDate = ref<string | null>(null)
const uploadState = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
const restoreState = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
const clipboardState = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
const errorMsg = ref('')
const copied = ref(false)
const buildDate = new Date(__BUILD_DATE__)
  .toLocaleString('sv-SE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  .replace(',', '')
const buildSha = __BUILD_SHA__

const shareUrl = computed(() => {
  if (!savedUrl.value) return null
  const id = savedUrl.value.split('/').filter(Boolean).pop()
  const base = window.location.href.split('#')[0]
  return `${base}#/import?id=${id}`
})

onMounted(() => {
  const raw = localStorage.getItem(URL_KEY)
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      savedUrl.value = parsed.url
      backupDate.value = parsed.date
    } catch {
      // Not JSON — shouldn't happen, ignore
      savedUrl.value = null
    }
  }
})

async function copyShareUrl() {
  if (!shareUrl.value) return
  await navigator.clipboard.writeText(shareUrl.value)
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 2000)
}

async function uploadData() {
  const data = localStorage.getItem(DATA_KEY)
  if (!data) {
    errorMsg.value = 'No data found in storage.'
    uploadState.value = 'error'
    return
  }

  uploadState.value = 'loading'
  errorMsg.value = ''

  try {
    const form = new FormData()
    form.append('content', data)
    form.append('syntax', 'json')
    form.append('expiry_days', '365')

    const res = await fetch(DPASTE_API, { method: 'POST', body: form })
    if (!res.ok) throw new Error(`dpaste returned ${res.status}`)

    const url = (await res.text()).trim()
    const date = new Date().toISOString()
    localStorage.setItem(URL_KEY, JSON.stringify({ url, date }))
    savedUrl.value = url
    backupDate.value = date
    uploadState.value = 'success'
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Upload failed.'
    uploadState.value = 'error'
  }
}

async function restoreData() {
  if (!savedUrl.value) return

  restoreState.value = 'loading'
  errorMsg.value = ''

  try {
    const rawUrl = savedUrl.value.replace(/\/?$/, '.txt')
    const res = await fetch(rawUrl)
    if (!res.ok) throw new Error(`Fetch returned ${res.status}`)

    const text = await res.text()
    parseProtocols(text) // validates structure before saving
    localStorage.setItem(DATA_KEY, text)
    store.loadFromStorage()
    restoreState.value = 'success'
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Restore failed.'
    restoreState.value = 'error'
  }
}

async function importFromClipboard() {
  clipboardState.value = 'loading'
  errorMsg.value = ''

  try {
    const text = (await navigator.clipboard.readText()).trim()
    if (!text) throw new Error('Clipboard is empty.')

    // Extract paste ID from share link format: .../timers/#/import?id=XXXXX
    const shareMatch = text.match(/[#/]import\?id=([A-Za-z0-9]+)/)
    // Or direct dpaste URL: https://dpaste.com/XXXXX
    const dpasteMatch = text.match(/^https?:\/\/dpaste\.com\/([A-Za-z0-9]+)\/?$/)

    const pasteId = shareMatch?.[1] ?? dpasteMatch?.[1]
    if (!pasteId) throw new Error('Clipboard does not contain a valid dpaste or share URL.')

    const rawUrl = `https://dpaste.com/${pasteId}.txt`
    const res = await fetch(rawUrl)
    if (!res.ok) throw new Error(`Fetch returned ${res.status}`)

    const json = await res.text()
    parseProtocols(json)
    localStorage.setItem(DATA_KEY, json)

    const dpasteUrl = `https://dpaste.com/${pasteId}`
    const date = new Date().toISOString()
    localStorage.setItem(URL_KEY, JSON.stringify({ url: dpasteUrl, date }))
    savedUrl.value = dpasteUrl
    backupDate.value = date

    store.loadFromStorage()
    clipboardState.value = 'success'
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Import failed.'
    clipboardState.value = 'error'
  }
}
</script>

<template>
  <div class="settings">
    <header class="site-header">
      <div class="site-header-inner">
        <button class="back-btn" @click="router.replace('/')">
          <IconChevronLeft />
          Back
        </button>
        <span class="page-title">SETTINGS</span>
      </div>
    </header>

    <main class="main">
      <section class="card">
        <h2 class="card-title">
          <IconDownload />
          Install app
        </h2>
        <p v-if="pwaInstalled" class="card-desc">Timers is already installed on this device.</p>
        <p v-else-if="pwaIsIOS" class="card-desc">
          In Safari, tap Share (or ☰ <span class="hint-arrow">→</span> Share)
          <span class="hint-arrow">→</span> View More <span class="hint-arrow">→</span> Add to Home
          Screen.
        </p>
        <template v-else-if="pwaCanPrompt">
          <p class="card-desc">Install Timers on this device for quick access and offline use.</p>
          <button
            class="action-btn action-btn--primary action-btn--install action-btn--block"
            @click="installPwa"
          >
            <IconDownload class="btn-icon" />
            Install
          </button>
        </template>
        <p v-else class="card-desc">Installation is not available in this browser.</p>
      </section>

      <section class="card">
        <h2 class="card-title">
          <IconSound />
          Sound
        </h2>
        <p class="card-desc">Tap a theme to preview and select.</p>
        <div class="card-body">
          <div class="theme-grid">
            <button
              v-for="theme in themes"
              :key="theme.id"
              class="theme-btn"
              :class="{ 'theme-btn--active': audioTheme.themeId === theme.id }"
              @click="selectTheme(theme.id)"
            >
              <span class="theme-btn-name">{{ theme.name }}</span>
              <span class="theme-btn-desc">{{ theme.description }}</span>
            </button>
          </div>
          <div v-if="isDev" class="theme-preview">
            <span class="theme-preview-label">Preview active theme (dev)</span>
            <div class="theme-preview-btns">
              <button class="preview-btn" @click="previewBeep">Beep</button>
              <button class="preview-btn" @click="previewPhase">Phase</button>
              <button class="preview-btn" @click="previewComplete">Complete</button>
            </div>
          </div>
        </div>
      </section>

      <section class="card">
        <h2 class="card-title">
          <IconDatabase />
          Data
        </h2>
        <p class="card-desc">Back up, restore, or import your timers.</p>
        <div class="card-body">
          <div class="card-row">
            <div class="card-info">
              <span class="card-label">Backup to cloud</span>
              <span class="card-desc"
                >Saves a copy of your timers to dpaste.com and stores the link.</span
              >
            </div>
            <button
              class="action-btn action-btn--primary"
              :disabled="uploadState === 'loading'"
              @click="uploadData"
            >
              {{ uploadState === 'loading' ? 'Uploading…' : 'Upload' }}
            </button>
          </div>

          <Transition name="fade">
            <div v-if="uploadState === 'success'" class="status status--ok">
              Uploaded successfully.
            </div>
          </Transition>

          <div v-if="backupDate" class="card-row">
            <span class="card-desc"
              >Last backup:
              <span class="card-text-mono">{{ new Date(backupDate).toLocaleString() }}</span></span
            >
          </div>

          <hr class="card-divider" />

          <div class="card-row">
            <div class="card-info">
              <span class="card-label">Restore from URL</span>
              <div v-if="savedUrl" class="url-row">
                <span class="card-url">{{ savedUrl }}</span>
                <button
                  class="copy-btn"
                  :class="{ 'copy-btn--ok': copied }"
                  @click="copyShareUrl"
                  :aria-label="copied ? 'Copied' : 'Copy share link'"
                >
                  <IconCopy v-if="!copied" />
                  <IconCheck v-else />
                </button>
              </div>
              <span v-else class="card-desc card-desc--muted">No URL saved yet.</span>
            </div>
            <button
              class="action-btn action-btn--ghost"
              :disabled="!savedUrl || restoreState === 'loading'"
              @click="restoreData"
            >
              {{ restoreState === 'loading' ? 'Restoring…' : 'Restore' }}
            </button>
          </div>

          <Transition name="fade">
            <div v-if="restoreState === 'success'" class="status status--ok">
              Timers restored successfully.
            </div>
          </Transition>

          <hr class="card-divider" />

          <div class="card-row">
            <div class="card-info">
              <span class="card-label">Import from clipboard</span>
              <span class="card-desc">Paste a dpaste URL or share link from your clipboard.</span>
            </div>
            <button
              class="action-btn action-btn--ghost"
              :disabled="clipboardState === 'loading'"
              @click="importFromClipboard"
            >
              {{ clipboardState === 'loading' ? 'Importing…' : 'Import' }}
            </button>
          </div>

          <Transition name="fade">
            <div v-if="clipboardState === 'success'" class="status status--ok">
              Imported successfully.
            </div>
          </Transition>

          <Transition name="fade">
            <div v-if="errorMsg" class="status status--err">{{ errorMsg }}</div>
          </Transition>
        </div>
      </section>

      <section class="card">
        <h2 class="card-title">
          <IconInfo />
          About
        </h2>
        <div class="card-body">
          <div class="about-links">
            <a href="https://github.com/iax7" target="_blank" rel="noreferrer" class="about-link">
              <IconHeart class="about-link-icon about-link-icon--heart" />
              <span class="about-link-text">
                <span class="about-link-kicker">Made with love by</span>
                <span class="about-link-value">iax7</span>
              </span>
              <IconExternal class="about-link-external" />
            </a>
            <a
              href="https://github.com/iax7/timers"
              target="_blank"
              rel="noreferrer"
              class="about-link"
            >
              <IconGithub class="about-link-icon" />
              <span class="about-link-text">
                <span class="about-link-kicker">Source code</span>
                <span class="about-link-value">iax7/timers</span>
              </span>
              <IconExternal class="about-link-external" />
            </a>
          </div>
          <dl class="about-meta">
            <div class="about-meta-row">
              <dt class="card-desc">Build</dt>
              <dd class="card-text-mono">{{ buildDate }}</dd>
            </div>
            <div class="about-meta-row">
              <dt class="card-desc">Commit</dt>
              <dd class="card-text-mono">{{ buildSha }}</dd>
            </div>
          </dl>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.settings {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* Header */
.site-header {
  border-bottom: 1px solid var(--border);
  padding: 0 1.25rem;
  position: sticky;
  top: 0;
  background: rgba(12, 12, 20, 0.82);
  backdrop-filter: blur(12px) saturate(1.2);
  z-index: 10;
}

.site-header-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 1rem;
  height: 3.5rem;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  background: transparent;
  border: 1px solid var(--border-bright);
  border-radius: var(--radius-sm);
  color: var(--text-dim);
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  cursor: pointer;
  padding: 0.4rem 1rem;
  transition:
    background 0.18s var(--ease-out),
    border-color 0.18s var(--ease-out),
    color 0.18s var(--ease-out),
    transform 0.15s var(--ease-out);
}

.back-btn svg {
  width: 20px;
  height: 20px;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.07);
  color: var(--text);
  border-color: var(--text-dim);
}

.page-title {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 1rem;
  font-weight: 900;
  letter-spacing: 0.12em;
  color: var(--text);
}

/* Main */
.main {
  flex: 1;
  width: 100%;
  max-width: 36rem;
  margin: 0 auto;
  padding: 2rem 1.25rem 3rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* Cards */
.card {
  background: color-mix(in srgb, var(--bg-card) 78%, transparent);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  backdrop-filter: blur(10px);
  transition:
    border-color 0.22s var(--ease-out),
    box-shadow 0.22s var(--ease-out);
  animation: card-in 0.35s var(--ease-out) both;
}

.card:nth-of-type(2) {
  animation-delay: 55ms;
}

.card:nth-of-type(3) {
  animation-delay: 110ms;
}

.card:nth-of-type(4) {
  animation-delay: 165ms;
}

@keyframes card-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card:hover {
  border-color: var(--border-bright);
  box-shadow: 0 12px 32px -20px rgba(0, 0, 0, 0.8);
}

.card-title {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0;
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text);
}

.card-title svg {
  width: 18px;
  height: 18px;
  color: var(--accent);
  flex-shrink: 0;
}

.card-body {
  border-top: 1px solid var(--border);
  padding-top: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

/* About */
.about-links {
  display: flex;
  flex-direction: column;
}

.about-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 0;
  color: var(--text-dim);
  text-decoration: none;
  transition: color 0.18s var(--ease-out);
}

.about-link + .about-link {
  border-top: 1px solid var(--border);
}

.about-link:hover {
  color: var(--accent);
}

.about-link-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: var(--text-muted);
}

.about-link-icon--heart {
  color: var(--accent-orange);
}

.about-link-text {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  flex: 1;
  min-width: 0;
}

.about-link-kicker {
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.about-link-value {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--text);
  transition: color 0.18s var(--ease-out);
}

.about-link:hover .about-link-value {
  color: var(--accent);
}

.about-link-external {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  color: var(--text-muted);
  transition:
    color 0.18s var(--ease-out),
    transform 0.18s var(--ease-out);
}

.about-link:hover .about-link-external {
  color: var(--accent);
  transform: translate(1px, -1px);
}

.about-meta {
  margin-top: 0.25rem;
  padding-top: 0.9rem;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.about-meta-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}

.card-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.card-divider {
  border: 0;
  border-top: 1px solid var(--border);
  margin: 0.25rem 0;
  width: 100%;
}

.card-info {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
}

.card-label {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--text);
}

.card-desc {
  font-size: 0.75rem;
  color: var(--text-dim);
}

.card-desc strong {
  color: var(--text);
  font-weight: 600;
}

.hint-arrow {
  font-family: system-ui, sans-serif;
}

.card-desc--muted {
  color: var(--text-muted);
}

.card-url {
  font-size: 0.72rem;
  color: var(--accent);
  word-break: break-all;
  font-family: 'IBM Plex Mono', monospace;
}

.url-row {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.copy-btn {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: transparent;
  border: 1px solid var(--border-bright);
  border-radius: var(--radius-sm);
  color: var(--text-muted);
  cursor: pointer;
  transition:
    color 0.18s var(--ease-out),
    border-color 0.18s var(--ease-out),
    background 0.18s var(--ease-out),
    transform 0.15s var(--ease-out);
}

.copy-btn svg {
  width: 13px;
  height: 13px;
}

.copy-btn:hover {
  color: var(--text);
  border-color: var(--text-dim);
}

.copy-btn--ok {
  color: var(--accent);
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent) 10%, transparent);
}

/* Buttons */
.action-btn {
  flex-shrink: 0;
  padding: 0.45rem 1.1rem;
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 0.9rem;
  font-weight: 700;
  letter-spacing: 0.07em;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition:
    background 0.18s var(--ease-out),
    color 0.18s var(--ease-out),
    border-color 0.18s var(--ease-out),
    box-shadow 0.18s var(--ease-out),
    transform 0.15s var(--ease-out);
  border: 1px solid;
}

.action-btn--install {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.action-btn--block {
  width: 100%;
  justify-content: center;
  padding-block: 0.7rem;
}

.btn-icon {
  width: 14px;
  height: 14px;
}

.action-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.action-btn--primary {
  background: var(--accent);
  color: var(--accent-on);
  border-color: var(--accent);
}

.action-btn--primary:not(:disabled):hover {
  background: var(--accent-hover);
  border-color: var(--accent-hover);
  box-shadow: 0 0 14px color-mix(in srgb, var(--accent) 35%, transparent);
}

.action-btn--ghost {
  background: transparent;
  color: var(--text-dim);
  border-color: var(--border-bright);
}

.action-btn--ghost:not(:disabled):hover {
  background: rgba(255, 255, 255, 0.07);
  color: var(--text);
  border-color: var(--text-dim);
}

/* Status */
.status {
  font-size: 0.78rem;
  padding: 0.4rem 0.75rem;
  border-radius: 5px;
  letter-spacing: 0.02em;
}

.status--ok {
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  color: var(--accent);
  border: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
}

.status--err {
  background: color-mix(in srgb, var(--accent-red) 12%, transparent);
  color: var(--accent-red);
  border: 1px solid color-mix(in srgb, var(--accent-red) 25%, transparent);
}

.card-text-mono {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.8rem;
  color: var(--text-dim);
  letter-spacing: 0.04em;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Sound theme picker */
.theme-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}

.theme-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.25rem;
  background: transparent;
  border: 1px solid var(--border-bright);
  border-radius: 8px;
  padding: 0.7rem 0.85rem;
  color: var(--text-dim);
  cursor: pointer;
  text-align: left;
  transition:
    background 0.18s ease-out,
    border-color 0.18s ease-out,
    color 0.18s ease-out,
    transform 0.15s ease-out;
}

.theme-btn:hover {
  background: rgba(255, 255, 255, 0.07);
  color: var(--text);
  border-color: var(--text-dim);
}

.theme-btn--active {
  border-color: var(--accent);
  color: var(--accent);
  background: color-mix(in srgb, var(--accent) 10%, transparent);
}

.theme-btn--active:hover {
  background: color-mix(in srgb, var(--accent) 14%, transparent);
  border-color: var(--accent);
  color: var(--accent);
}

.theme-btn-name {
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 0.95rem;
  font-weight: 800;
  letter-spacing: 0.06em;
}

.theme-btn-desc {
  font-size: 0.7rem;
  letter-spacing: 0.02em;
  color: var(--text-muted);
}

.theme-btn--active .theme-btn-desc {
  color: color-mix(in srgb, var(--accent) 70%, var(--text-dim));
}

.theme-preview {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 0.9rem;
  padding-top: 0.9rem;
  border-top: 1px solid var(--border);
}

.theme-preview-label {
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.theme-preview-btns {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.4rem;
}

.preview-btn {
  background: transparent;
  border: 1px solid var(--border-bright);
  border-radius: 6px;
  padding: 0.55rem 0.4rem;
  color: var(--text-dim);
  cursor: pointer;
  font-family: 'Barlow Condensed', sans-serif;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transition:
    background 0.18s ease-out,
    border-color 0.18s ease-out,
    color 0.18s ease-out,
    transform 0.15s ease-out;
}

.preview-btn:hover {
  background: rgba(255, 255, 255, 0.07);
  color: var(--text);
  border-color: var(--text-dim);
}
</style>
