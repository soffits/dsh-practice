export const clock = seconds => {
  const whole = Math.max(0, Math.ceil(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

export const short = (value, digits = 1) => (Number.isFinite(value) ? String(Number(value.toFixed(digits))) : '')

export const METRICS = Object.freeze({
  speech_rate_wpm: { unit: 'wpm', digits: 0 },
  articulation_rate_syll_per_s: { unit: 'syll/s', digits: 1 },
  phonation_time_ratio: { percent: true },
  mean_length_of_run_words: { unit: 'words', digits: 1 },
  pauses_per_min: { unit: '/min', digits: 1 },
  long_pauses_per_min: { unit: '/min', digits: 1 },
  longest_pause_s: { unit: 's', digits: 1 },
  fillers_per_100_words: { unit: '/100', digits: 1 },
  response_time_share: { percent: true },
  words: { digits: 0 },
  duration_s: { clock: true },
  median_sentence_range_st: { unit: 'st', digits: 1 },
  flat_sentence_share: { percent: true },
  asr_confidence_mean: { percent: true },
  phone_error_rate: { percent: true },
  repeated_sound_patterns: { digits: 0 },
  errors_per_100_words: { unit: '/100', digits: 1 },
  accuracy: { percent: true },
})

export const SPEAKING_SIGNALS = Object.freeze(['duration_s', 'words', 'speech_rate_wpm', 'pauses_per_min', 'fillers_per_100_words', 'phonation_time_ratio', 'mean_length_of_run_words', 'response_time_share'])
export const TREND_SIGNALS = Object.freeze(['speech_rate_wpm', 'pauses_per_min', 'fillers_per_100_words', 'phonation_time_ratio', 'mean_length_of_run_words', 'articulation_rate_syll_per_s', 'median_sentence_range_st'])

export function metricText(name, value) {
  if (!Number.isFinite(value)) return ''
  const spec = METRICS[name] ?? {}
  if (spec.clock) return clock(value)
  if (spec.percent) return `${Math.round(value * 100)}%`
  return `${short(value, spec.digits ?? 1)}${spec.unit ? ` ${spec.unit}` : ''}`
}

export const lastValue = series => (series?.length ? series.at(-1).value : null)

export const when = value => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function sessionProgress(session) {
  const items = session?.plan?.items ?? []
  return { done: items.filter(item => item.state === 'done').length, total: items.length }
}

export const nextItem = session => (session?.plan?.items ?? []).find(item => item.state !== 'done') ?? null

export const minutesOf = item => item?.minutes ?? null

export function countUnits(text) {
  const cjk = text.match(/[㐀-鿿぀-ヿ가-힯]/g)?.length ?? 0
  const words = text.replace(/[㐀-鿿぀-ヿ가-힯]/g, ' ').match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)?.length ?? 0
  return words + cjk
}
