import { beforeEach, describe, expect, it, vi } from 'vitest'

const DISMISSED_KEY = 'pwa_install_dismissed_v1'

function beforeInstallPrompt(outcome: 'accepted' | 'dismissed' = 'accepted') {
  const event = new Event('beforeinstallprompt') as Event & {
    prompt: ReturnType<typeof vi.fn<() => Promise<void>>>
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
  }
  event.prompt = vi.fn<() => Promise<void>>(async () => {})
  event.userChoice = Promise.resolve({ outcome })
  return event
}

async function loadComposable() {
  const { usePwaInstall } = await import('@/composables/usePwaInstall')
  return usePwaInstall()
}

describe('usePwaInstall', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('shows the banner when installable and installs the app', async () => {
    const pwa = await loadComposable()
    expect(pwa.showBanner.value).toBe(false)

    const event = beforeInstallPrompt()
    window.dispatchEvent(event)
    expect(pwa.showBanner.value).toBe(true)

    await pwa.install()

    expect(event.prompt).toHaveBeenCalled()
    expect(pwa.isInstalled.value).toBe(true)
    expect(pwa.showBanner.value).toBe(false)
  })

  it('persists dismissal and does not prompt again', async () => {
    const first = await loadComposable()
    first.dismiss()

    expect(localStorage.getItem(DISMISSED_KEY)).toBe('1')

    vi.resetModules()
    const second = await loadComposable()
    window.dispatchEvent(beforeInstallPrompt())

    expect(second.dismissed.value).toBe(true)
    expect(second.showBanner.value).toBe(false)
  })

  it('treats dismissing the native prompt as a dismissal', async () => {
    const pwa = await loadComposable()
    window.dispatchEvent(beforeInstallPrompt('dismissed'))

    await pwa.install()

    expect(pwa.dismissed.value).toBe(true)
    expect(localStorage.getItem(DISMISSED_KEY)).toBe('1')
  })

  it('marks the app as installed when appinstalled fires', async () => {
    const pwa = await loadComposable()
    window.dispatchEvent(new Event('appinstalled'))

    expect(pwa.isInstalled.value).toBe(true)
  })
})
