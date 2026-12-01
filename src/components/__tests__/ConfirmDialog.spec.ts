import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

function mountDialog() {
  return mount(ConfirmDialog, {
    props: { title: 'Delete timer?', message: 'Tabata will be permanently removed.' },
  })
}

describe('ConfirmDialog', () => {
  it('renders the title and message', () => {
    const wrapper = mountDialog()
    expect(wrapper.find('.dialog-title').text()).toBe('Delete timer?')
    expect(wrapper.find('.dialog-message').text()).toContain('Tabata')
  })

  it('emits confirm when Delete is clicked', async () => {
    const wrapper = mountDialog()
    await wrapper.find('.btn--danger').trigger('click')
    expect(wrapper.emitted('confirm')).toHaveLength(1)
    expect(wrapper.emitted('cancel')).toBeFalsy()
  })

  it('emits cancel when Cancel is clicked', async () => {
    const wrapper = mountDialog()
    await wrapper.find('.btn--ghost').trigger('click')
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('confirm')).toBeFalsy()
  })

  it('emits cancel on backdrop click', async () => {
    const wrapper = mountDialog()
    await wrapper.find('.modal-backdrop').trigger('click')
    expect(wrapper.emitted('cancel')).toHaveLength(1)
  })

  it('does not cancel when the dialog body is clicked', async () => {
    const wrapper = mountDialog()
    await wrapper.find('.dialog').trigger('click')
    expect(wrapper.emitted('cancel')).toBeFalsy()
  })

  it('emits cancel on Escape but not on other keys', async () => {
    const wrapper = mountDialog()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    await nextTick()
    expect(wrapper.emitted('cancel')).toBeFalsy()

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(wrapper.emitted('cancel')).toHaveLength(1)
  })
})
