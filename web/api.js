export const url = (path, query = {}) => {
  const target = new URL(`api/practice/${path}`, document.baseURI)
  for (const [key, value] of Object.entries(query)) if (value !== undefined && value !== null && value !== '') target.searchParams.set(key, String(value))
  return target.href
}

async function answer(response) {
  let body = null
  try {
    body = await response.json()
  } catch { }
  if (!response.ok) throw new Error(body?.error ?? `HTTP ${response.status}`)
  return body
}

export const read = (path, query) => fetch(url(path, query), { headers: { accept: 'application/json' } }).then(answer)
export const write = (path, body) => fetch(url(path), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(answer)

export const clipType = type => {
  const base = String(type || '').split(';')[0].trim().toLowerCase()
  return { 'video/webm': 'audio/webm', 'video/mp4': 'audio/mp4', 'video/ogg': 'audio/ogg', 'application/ogg': 'audio/ogg', 'audio/x-m4a': 'audio/mp4', 'audio/mp3': 'audio/mpeg' }[base] ?? base
}

export function upload(clip, query, onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', url('attempt/audio', query))
    request.setRequestHeader('content-type', clipType(clip.type) || 'application/octet-stream')
    request.upload.onprogress = event => { if (event.lengthComputable) onProgress(event.loaded / event.total) }
    request.onerror = () => reject(new Error('The upload could not reach the server.'))
    request.onload = () => {
      let body = null
      try { body = JSON.parse(request.responseText) } catch { }
      if (request.status >= 200 && request.status < 300) resolve(body)
      else reject(new Error(body?.error ?? `HTTP ${request.status}`))
    }
    request.send(clip)
  })
}
