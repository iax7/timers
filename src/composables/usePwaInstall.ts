import { computed, ref } from 'vue'

const DISMISSED_KEY = 'pwa_install_dismissed_v1'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const isInstalled = ref(false)
const isIOS = ref(false)
const dismissed = ref(false)
let initialized = false

function isStandalone() {
  if (typeof window === 'undefined') return false
  return (
    (window.matchMedia?.('(display-mode: standalone)').matches ?? false) ||
    ('standalone' in navigator &&
      (navigator as Navigator & { standalone?: boolean }).standalone === true)
  )
}

function dismiss() {
  dismissed.value = true
  localStorage.setItem(DISMISSED_KEY, '1')
}

function init() {
  if (initialized || typeof window === 'undefined') return
  initialized = true

  dismissed.value = localStorage.getItem(DISMISSED_KEY) === '1'
  isInstalled.value = isStandalone()

  const ua = navigator.userAgent
  isIOS.value =
    (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) &&
    !('MSStream' in window)

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt.value = event as BeforeInstallPromptEvent
  })

  window.addEventListener('appinstalled', () => {
    isInstalled.value = true
    deferredPrompt.value = null
  })
}

export function usePwaInstall() {
  init()

  const canPrompt = computed(() => !!deferredPrompt.value)
  const showBanner = computed(
    () => !isInstalled.value && !dismissed.value && (canPrompt.value || isIOS.value),
  )

  async function install() {
    const promptEvent = deferredPrompt.value
    if (!promptEvent) return false

    deferredPrompt.value = null
    await promptEvent.prompt()
    const { outcome } = await promptEvent.userChoice

    if (outcome === 'accepted') {
      isInstalled.value = true
    } else if (outcome === 'dismissed') {
      dismiss()
    }
    return outcome === 'accepted'
  }

  return { isInstalled, isIOS, dismissed, canPrompt, showBanner, install, dismiss }
}
