import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const BASE = 'en'
const TAG = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/

export async function readLocales(dir) {
  const out = {}
  for (const name of (await readdir(dir)).sort()) {
    const tag = name.replace(/\.json$/, '')
    if (tag === name || !TAG.test(tag)) continue
    const value = JSON.parse(await readFile(join(dir, name), 'utf8'))
    if (typeof value?.ui === 'object' && value.ui !== null) out[tag] = value.ui
  }
  return out
}

const primary = tag => tag.split('-')[0]

export function tables(locales) {
  const base = locales[BASE] ?? {}
  const out = {}
  for (const tag of Object.keys(locales)) {
    out[tag] = { ...base, ...(locales[primary(tag)] ?? {}), ...locales[tag] }
    if (out[primary(tag)] === undefined && locales[primary(tag)] === undefined) out[primary(tag)] = out[tag]
  }
  return out
}

export function wordsIn(dir) {
  return () => readLocales(dir).then(tables)
}
