import { expect, it } from 'vitest'
import { operations, searchOperations } from '../registry/registry.js'
import en from './en.js'
import hi from './hi.js'

it('covers the English interface and every tool card in Hindi', () => {
  for (const key of Object.keys(en)) expect(hi[key], key).toBeTruthy()
  for (const { id } of operations) {
    expect(hi[id + '.name'], id).toBeTruthy()
    expect(hi[id + '.description'], id).toBeTruthy()
  }
})
it('finds translated tool names without losing English search', () => {
  for (const term of ['रंग उलटें', 'Invert'])
    expect(searchOperations(term, (key) => hi[key]).some((op) => op.id === 'invert-image')).toBe(true)
})
import zh from './zh.js'

it('covers the English interface and every tool card in Chinese', () => {
  for (const key of Object.keys(en)) expect(zh[key], key).toBeTruthy()
  for (const { id } of operations) {
    expect(zh[id + '.name'], id).toBeTruthy()
    expect(zh[id + '.description'], id).toBeTruthy()
  }
})
it('finds translated Chinese tool names without losing English search', () => {
  for (const term of ['反转图片颜色', 'Invert'])
    expect(searchOperations(term, (key) => zh[key]).some((op) => op.id === 'invert-image')).toBe(true)
})