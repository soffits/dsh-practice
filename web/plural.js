export function counted(t, key, n, vars = {}) {
  let category = 'other'
  try { category = new Intl.PluralRules(t.language || 'en').select(n) } catch { }
  const form = `${key}.${category}`
  const text = category === 'other' ? form : t(form, { ...vars, n })
  return text === form || !text ? t(`${key}.other`, { ...vars, n }) : text
}

export const PLURAL_FORM = /\.(zero|one|two|few|many|other)$/
