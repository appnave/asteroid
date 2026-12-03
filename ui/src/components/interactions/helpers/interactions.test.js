import { describe, it, expect } from 'vitest'

import getNormalizedTabs, { defaultTabs } from './get-normalized-tabs.js'
import getInteractionConfig from './get-interaction-config.js'
import getSubmitPayload from './get-submit-payload.js'
import isPreviewableFile from './is-previewable-file.js'
import getValidTab from './get-valid-tab.js'
import isSafeUrl from './is-safe-url.js'

describe('getNormalizedTabs', () => {
  it('returns defaults when empty', () => {
    expect(getNormalizedTabs([])).toEqual(defaultTabs)
  })

  it('appends default internal note when missing', () => {
    const tabs = [{ value: 'broker', label: 'Responder ao corretor' }]

    expect(getNormalizedTabs(tabs)).toEqual([...tabs, defaultTabs[1]])
  })

  it('keeps custom internal note as given, without duplicating', () => {
    const tabs = [{ value: 'internal_note', label: 'Nota' }, { value: 'sent', label: 'Cliente' }]

    expect(getNormalizedTabs(tabs)).toEqual(tabs)
  })
})

describe('getInteractionConfig', () => {
  it.each([
    ['received', 'received', 'sym_r_person', 'enviou uma mensagem pelo app'],
    ['sent', 'sent', 'sym_r_chat', 'respondeu ao cliente'],
    ['internal_note', 'internal_note', 'sym_r_lock', 'adicionou uma nota interna']
  ])('maps %s', (type, layout, icon, actionLabel) => {
    expect(getInteractionConfig({ type })).toEqual({ layout, icon, actionLabel })
  })

  it('falls back to sent layout for unknown type', () => {
    expect(getInteractionConfig({ type: 'broker' }).layout).toBe('sent')
  })

  it('prefers item action_label, then actionLabels prop', () => {
    expect(getInteractionConfig({ type: 'sent', actionLabels: { sent: 'respondeu' } }).actionLabel).toBe('respondeu')
    expect(getInteractionConfig({ type: 'sent', actionLabels: { sent: 'x' }, actionLabel: 'item' }).actionLabel).toBe('item')
  })
})

describe('getSubmitPayload', () => {
  it('merges type, values and attachments', () => {
    const attachments = [{ name: 'a.jpg', url: 'https://x/a.jpg', format: 'image/jpeg' }]

    expect(getSubmitPayload({ type: 'sent', values: { message: 'Oi', status: 'open' }, attachments }))
      .toEqual({ type: 'sent', message: 'Oi', status: 'open', attachments })
  })

  it('type wins over a field named type', () => {
    expect(getSubmitPayload({ type: 'internal_note', values: { type: 'x' }, attachments: [] }).type).toBe('internal_note')
  })
})

describe('isPreviewableFile', () => {
  it.each([
    ['https://s3/a.pdf', true],
    ['https://s3/a.JPG?X-Amz-Signature=1', true],
    ['https://s3/a.png', true],
    ['https://s3/a.docx', false],
    ['', false]
  ])('%s → %s', (url, expected) => {
    expect(isPreviewableFile(url)).toBe(expected)
  })
})

describe('getValidTab', () => {
  const tabs = [{ value: 'broker' }, { value: 'internal_note' }]

  it('keeps the value when it exists in tabs', () => {
    expect(getValidTab({ tabs, value: 'internal_note' })).toBe('internal_note')
  })

  it('falls back to the first tab when the value does not exist', () => {
    expect(getValidTab({ tabs, value: 'sent' })).toBe('broker')
  })
})

describe('isSafeUrl', () => {
  it.each([
    ['https://s3/a.pdf', true],
    ['http://s3/a.pdf', true],
    ['/media/a.pdf', true],
    ['javascript:alert(1)//.pdf', false],
    ['JavaScript:alert(1)', false],
    ['data:text/html;base64,PHNjcmlwdD4=', false],
    ['', false]
  ])('%s → %s', (url, expected) => {
    expect(isSafeUrl(url)).toBe(expected)
  })

  it('unsafe url is never previewable', () => {
    expect(isPreviewableFile('javascript:alert(1)//.pdf')).toBe(false)
  })
})
