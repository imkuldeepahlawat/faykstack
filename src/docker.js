import { spawnSync } from 'node:child_process'

const LABEL = 'faykstack'
const containerName = (id) => `faykstack-${id}`

// `show` streams to stderr, so stdout stays safe to eval.
function docker(args, { show = false, allowFailure = false } = {}) {
  const res = spawnSync('docker', args, { encoding: 'utf8', stdio: show ? ['ignore', 2, 2] : ['ignore', 'pipe', 'pipe'] })
  if (res.error) throw new Error(`cannot run docker: ${res.error.message}`)
  if (res.status !== 0 && !allowFailure) throw new Error(`docker ${args[0]} failed: ${(res.stderr ?? '').trim() || `exit ${res.status}`}`)
  return { ok: res.status === 0, out: (res.stdout ?? '').trim(), err: (res.stderr ?? '').trim() }
}

export function requireDaemon() {
  if (!docker(['info'], { allowFailure: true }).ok) throw new Error('Docker is not running. Start Docker and try again.')
}

// Docker holds the only record of what is running.
export const running = () =>
  docker(['ps', '-a', '--filter', `label=${LABEL}`, '--format', `{{.Label "${LABEL}"}}\t{{.Status}}\t{{.Ports}}`]).out
    .split('\n').filter(Boolean).map((line) => { const [id, status, ports] = line.split('\t'); return { id, status, ports } })

export const hasImage = (image) => docker(['image', 'inspect', image], { allowFailure: true }).ok
export const pull = (image) => docker(['pull', image], { show: true })
export const removeImage = (image) => docker(['rmi', image])
export const removeContainer = (id) => docker(['rm', '-f', '-v', containerName(id)], { allowFailure: true })
export const logs = (id) => { const { out, err } = docker(['logs', '--tail', '25', containerName(id)], { allowFailure: true }); return `${out}\n${err}`.trim() }

export async function start(id, { image, port, command = [], settings = {} }, hostPort = '') {
  docker(['run', '-d', '--name', containerName(id), '--label', `${LABEL}=${id}`, '-p', `127.0.0.1:${hostPort}:${port}`, ...Object.entries(settings).flatMap(([k, v]) => ['-e', `${k}=${v}`]), image, ...command])
  const url = docker(['port', containerName(id), `${port}/tcp`]).out.replace('127.0.0.1', 'http://localhost')
  const deadline = Date.now() + 120_000
  while (Date.now() < deadline) {
    if (!docker(['ps', '-q', '--filter', `name=^${containerName(id)}$`]).out) throw new Error(`${id} exited during startup:\n${logs(id)}`)
    try { await fetch(url, { signal: AbortSignal.timeout(2000) }); return url } catch { await new Promise((r) => setTimeout(r, 500)) }
  }
  throw new Error(`${id} did not answer on ${url} within 120s:\n${logs(id)}`)
}
