import { describe, it, expect } from 'vitest'
import {
  booleanLabel,
  date,
  dateTime,
  decimal,
  formatDocument,
  formatPhone,
  humanize,
  money,
  optionLabel,
  percent,
  squareArea
} from './filters.js'

describe('date', () => {
  it('formata data ISO para dd/MM/yyyy', () => {
    expect(date('2026-11-30')).toBe('30/11/2026')
  })

  it('aceita objeto Date', () => {
    expect(date(new Date(2026, 0, 15))).toBe('15/01/2026')
  })

  it('retorna vazio para valor vazio', () => {
    expect(date('')).toBe('')
    expect(date(null)).toBe('')
  })

  it('retorna vazio para data inválida', () => {
    expect(date('nao-e-data')).toBe('')
  })

  it('aceita token customizado', () => {
    expect(date('2026-11-30', 'yyyy')).toBe('2026')
  })
})

describe('dateTime', () => {
  it('formata data ISO para dd/MM/yyyy às HH:mm:ss', () => {
    expect(dateTime('2026-11-30T14:30:00')).toBe('30/11/2026 às 14:30:00')
  })

  it('retorna vazio para valor vazio', () => {
    expect(dateTime('')).toBe('')
  })
})

describe('money', () => {
  it('formata número como moeda BRL', () => {
    expect(money(1234.56)).toContain('1.234,56')
  })

  it('retorna vazio para null', () => {
    expect(money(null)).toBe('')
  })

  it('retorna vazio para NaN', () => {
    expect(money('texto')).toBe('')
  })
})

describe('decimal', () => {
  it('formata número com separador de milhar', () => {
    expect(decimal(1234)).toBe('1.234')
  })

  it('0 retorna vazio', () => {
    expect(decimal(0)).toBe('')
  })

  it('formata string numérica', () => {
    expect(decimal('9876')).toBe('9.876')
  })
})

describe('percent', () => {
  it('formata 50 como 50,00%', () => {
    expect(percent(50)).toContain('50,00')
    expect(percent(50)).toContain('%')
  })

  it('0 retorna vazio', () => {
    expect(percent(0)).toBe('')
  })
})

describe('squareArea', () => {
  it('formata número com sufixo m²', () => {
    expect(squareArea(100)).toBe('100 m²')
  })

  it('formata número grande', () => {
    expect(squareArea(1500)).toBe('1.500 m²')
  })

  it('0 retorna vazio', () => {
    expect(squareArea(0)).toBe('')
  })

  it('aceita sufixo customizado', () => {
    expect(squareArea(50, 'ha')).toBe('50 ha')
  })
})

describe('formatPhone', () => {
  it('formata celular de 11 dígitos', () => {
    expect(formatPhone('11987654321')).toBe('(11) 98765-4321')
  })

  it('formata fixo de 10 dígitos', () => {
    expect(formatPhone('1134567890')).toBe('(11) 3456-7890')
  })
})

describe('formatDocument', () => {
  it('formata CPF (11 dígitos)', () => {
    expect(formatDocument('12345678901')).toBe('123.456.789-01')
  })

  it('formata CNPJ (14 dígitos)', () => {
    expect(formatDocument('12345678000195')).toBe('12.345.678/0001-95')
  })

  it('retorna vazio para valor vazio', () => {
    expect(formatDocument('')).toBe('')
  })
})

describe('optionLabel', () => {
  const options = [
    { value: 1, label: 'Um' },
    { value: 2, label: 'Dois' }
  ]

  it('retorna o label da opção cujo value corresponde', () => {
    expect(optionLabel(options, 1)).toBe('Um')
  })

  it('compara value como string', () => {
    expect(optionLabel(options, '2')).toBe('Dois')
  })

  it('retorna vazio quando não encontra', () => {
    expect(optionLabel(options, 99)).toBe('')
  })

  it('sem options retorna vazio', () => {
    expect(optionLabel([], 1)).toBe('')
  })
})

describe('booleanLabel', () => {
  it('true retorna "Sim"', () => {
    expect(booleanLabel(true)).toBe('Sim')
  })

  it('false retorna "Não"', () => {
    expect(booleanLabel(false)).toBe('Não')
  })

  it('"true" (string) retorna "Sim"', () => {
    expect(booleanLabel('true')).toBe('Sim')
  })

  it('"false" (string) retorna "Não"', () => {
    expect(booleanLabel('false')).toBe('Não')
  })

  it('valor não parseável retorna o valor original', () => {
    expect(booleanLabel('invalido')).toBe('invalido')
  })

  it('aceita labels customizados', () => {
    expect(booleanLabel(true, 'Yes', 'No')).toBe('Yes')
    expect(booleanLabel(false, 'Yes', 'No')).toBe('No')
  })
})

describe('humanize', () => {
  it('campo boolean retorna label sim/não', () => {
    expect(humanize({ type: 'boolean' }, true)).toBe('Sim')
    expect(humanize({ type: 'boolean' }, false)).toBe('Não')
  })

  it('campo date formata a data', () => {
    expect(humanize({ type: 'date' }, '2026-11-30')).toBe('30/11/2026')
  })

  it('campo select retorna label da opção', () => {
    const field = { type: 'select', options: [{ value: 1, label: 'Ativo' }] }
    expect(humanize(field, 1)).toBe('Ativo')
  })

  it('campo select multiple retorna array de labels', () => {
    const field = { type: 'select', options: [{ value: 1, label: 'A' }, { value: 2, label: 'B' }], multiple: true }
    expect(humanize(field, [1, 2])).toEqual(['A', 'B'])
  })

  it('campo com mask phone formata o telefone', () => {
    expect(humanize({ mask: 'phone' }, '11987654321')).toBe('(11) 98765-4321')
  })

  it('campo com mask sem valor retorna o valor original', () => {
    expect(humanize({ mask: 'phone' }, '')).toBe('')
  })

  it('campo sem type retorna valor como está', () => {
    expect(humanize({}, 'texto livre')).toBe('texto livre')
  })
})
