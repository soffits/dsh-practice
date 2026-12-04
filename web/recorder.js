export const MIME_LADDER = Object.freeze(['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'])

export function pickMime(isTypeSupported) {
  if (typeof isTypeSupported !== 'function') return ''
  return MIME_LADDER.find(type => { try { return isTypeSupported(type) } catch { return false } }) ?? ''
}

export function recordingBlocker(env = globalThis) {
  if (env.isSecureContext === false) return 'insecure'
  if (!env.navigator?.mediaDevices?.getUserMedia) return 'no-microphone'
  if (typeof env.MediaRecorder !== 'function') return 'no-recorder'
  return null
}

export function reasonOf(error) {
  switch (error?.name) {
    case 'NotAllowedError': case 'SecurityError': return 'denied'
    case 'NotFoundError': case 'OverconstrainedError': return 'no-device'
    case 'NotReadableError': case 'AbortError': return 'busy'
    default: return 'failed'
  }
}

export const extensionOf = type => ({ 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a' })[String(type).split(';')[0]] ?? 'audio'

export const openMicrophone = () => navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 } })
export const closeStream = stream => { for (const track of stream?.getTracks?.() ?? []) track.stop() }

export async function startRecording({ stream: given, onLevel } = {}) {
  const stream = given ?? await openMicrophone()
  const mime = pickMime(MediaRecorder.isTypeSupported?.bind(MediaRecorder))
  let recorder
  try {
    recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
  } catch (error) {
    for (const track of stream.getTracks()) track.stop()
    throw error
  }
  const chunks = []
  recorder.ondataavailable = event => { if (event.data?.size > 0) chunks.push(event.data) }
  const meter = onLevel ? levelMeter(stream, onLevel) : () => {}
  const release = () => { meter(); for (const track of stream.getTracks()) track.stop() }
  const done = new Promise((resolve, reject) => {
    recorder.onstop = () => { release(); resolve(new Blob(chunks, { type: recorder.mimeType || mime || 'audio/webm' })) }
    recorder.onerror = event => { release(); reject(event.error ?? new Error('Recording failed.')) }
  })
  recorder.start(1000)
  return {
    mime: recorder.mimeType || mime,
    stop: () => { if (recorder.state !== 'inactive') recorder.stop(); return done },
    cancel: () => { recorder.onstop = release; if (recorder.state !== 'inactive') recorder.stop(); else release() },
  }
}

function levelMeter(stream, onLevel) {
  const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext
  if (!Context) return () => {}
  let context
  try {
    context = new Context()
    const analyser = context.createAnalyser()
    analyser.fftSize = 512
    context.createMediaStreamSource(stream).connect(analyser)
    const data = new Uint8Array(analyser.fftSize)
    let frame
    const tick = () => {
      analyser.getByteTimeDomainData(data)
      let peak = 0
      for (const value of data) peak = Math.max(peak, Math.abs(value - 128))
      onLevel(Math.min(1, peak / 90))
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => { cancelAnimationFrame(frame); context.close().catch(() => {}); onLevel(0) }
  } catch {
    context?.close().catch(() => {})
    return () => {}
  }
}
