import { describe, it, expect } from 'vitest'

import mergeInfiniteList from './merge-infinite-list.js'
import getInfiniteScrollTarget from './get-infinite-scroll-target.js'

describe('mergeInfiniteList', () => {
  it('appends results when not reverse', () => {
    expect(mergeInfiniteList({ list: [1, 2], results: [3, 4], reverse: false })).toEqual([1, 2, 3, 4])
  })

  it('reverses the page and prepends it when reverse (API newest first)', () => {
    // lista exibida: 3 (antiga) → 1 (recente); nova página da API: 4, 5 (mais antigas, recente primeiro)
    expect(mergeInfiniteList({ list: [3, 2, 1], results: [4, 5], reverse: true })).toEqual([5, 4, 3, 2, 1])
  })

  it('does not mutate inputs', () => {
    const list = [1]
    const results = [4, 5]

    mergeInfiniteList({ list, results, reverse: true })

    expect(list).toEqual([1])
    expect(results).toEqual([4, 5])
  })
})

describe('getInfiniteScrollTarget', () => {
  const selector = '#qas-infinite-scroll-1'

  it('uses own container selector when maxHeight is set, even inside overlay', () => {
    expect(getInfiniteScrollTarget({ selector, isOverlay: true, maxHeight: '400px' })).toBe(selector)
  })

  it('uses overlay content when inside overlay without maxHeight', () => {
    expect(getInfiniteScrollTarget({ selector, isOverlay: true, maxHeight: '' })).toBe('.pv-layout-overlay-drawer__content')
  })

  it('returns undefined (window) otherwise', () => {
    expect(getInfiniteScrollTarget({ selector, isOverlay: false, maxHeight: '' })).toBeUndefined()
  })
})
