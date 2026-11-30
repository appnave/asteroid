import { describe, it, expect } from 'vitest'
import filterListByHandle from './filter-list-by-handle.js'

describe('filterListByHandle', () => {
  it('inclui apenas itens com handle true', () => {
    const list = [
      { handle: true, item: 'a' },
      { handle: false, item: 'b' },
      { handle: true, item: 'c' }
    ]

    expect(filterListByHandle(list)).toEqual(['a', 'c'])
  })

  it('lista vazia retorna []', () => {
    expect(filterListByHandle([])).toEqual([])
  })

  it('sem argumentos retorna []', () => {
    expect(filterListByHandle()).toEqual([])
  })

  it('todos com handle false retorna []', () => {
    const list = [
      { handle: false, item: 'a' },
      { handle: false, item: 'b' }
    ]

    expect(filterListByHandle(list)).toEqual([])
  })

  it('inclui o item mesmo sendo objeto ou array', () => {
    const obj = { id: 1 }
    const list = [{ handle: true, item: obj }]

    expect(filterListByHandle(list)).toEqual([obj])
  })
})
