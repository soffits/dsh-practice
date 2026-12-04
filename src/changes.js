import { mkdir, stat } from 'node:fs/promises'
import { watch } from 'node:fs'
import { basename, sep } from 'node:path'

const QUIET = name => name === '.lock' || name.endsWith('.tmp')

export function createChanges({ root, jobsDir, onJobExit = () => {}, onRearm = () => {}, windowMs = 150 }) {
  const listeners = new Set()
  const folders = []
  let running = false
  let queue = null

  const touchAll = () => { for (const listener of listeners) { listener.touch('data'); listener.touch('jobs') } }

  const onRoot = (_event, name) => {
    if (name === null) return
    if (name === '') return void retry()
    const [learner, ...rest] = String(name).split(sep)
    if (rest.length === 0 || QUIET(basename(String(name)))) return
    for (const listener of listeners) if (listener.learner === learner) listener.touch('data')
  }
  const onJobs = (_event, name) => {
    if (name === null) return
    if (name === '') return void retry()
    const [hash, id, file] = String(name).split(sep)
    if (file === undefined || QUIET(file)) return
    if (file === 'exit') onJobExit(hash, id)
    for (const listener of listeners) if (listener.hash === hash) listener.touch('jobs')
  }

  async function arm(folder) {
    folder.watcher?.close()
    folder.watcher = undefined
    await mkdir(folder.path, { recursive: true, mode: folder.mode })
    folder.ino = (await stat(folder.path)).ino
    folder.watcher = watch(folder.path, { recursive: true }, folder.handler)
    folder.watcher.on('error', retry)
  }

  function ensure() {
    if (!running) return Promise.resolve()
    const pass = async () => {
      let rearmed = false
      for (const folder of folders) {
        const now = await stat(folder.path).then(info => info.ino, () => null)
        if (folder.watcher !== undefined && now === folder.ino) continue
        await arm(folder)
        rearmed = true
      }
      if (rearmed) { touchAll(); onRearm() }
    }
    const run = (queue ?? Promise.resolve()).catch(() => {}).then(pass)
    queue = run
    const clear = () => { if (queue === run) queue = null }
    run.then(clear, clear)
    return run
  }

  const retry = () => ensure().catch(() => {})

  async function start() {
    if (running) return
    running = true
    folders.push({ path: root, handler: onRoot, mode: undefined }, { path: jobsDir, handler: onJobs, mode: 0o700 })
    for (const folder of folders) await arm(folder)
  }

  function listen({ learner, hash }, send) {
    let pending = new Set()
    let timer
    const listener = {
      learner,
      hash,
      touch(what) {
        pending.add(what)
        timer ??= setTimeout(() => {
          const batch = [...pending]
          pending = new Set()
          timer = undefined
          send(batch)
        }, windowMs)
      },
      cancel: () => clearTimeout(timer),
    }
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
      listener.cancel()
    }
  }

  function stop() {
    running = false
    for (const listener of listeners) listener.cancel()
    listeners.clear()
    for (const folder of folders.splice(0)) folder.watcher?.close()
  }

  return { start, ensure, listen, stop }
}
