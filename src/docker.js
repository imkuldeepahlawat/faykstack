import { spawnSync } from 'node:child_process'

// Every mock joins this network and answers to its own name there, e.g. http://sqs:9324.
export const NETWORK = 'faykstack'
const MOCK_LABEL = 'faykstack'
const FORWARD_LABEL = 'faykstack.forward'
const FORWARD_IMAGE = 'alpine/socat:latest'
const containerName = (id) => `faykstack-${id}`
const forwarderName = (id, port) => `faykstack-forward-${id}-${port}`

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
const list = (label) =>
  docker(['ps', '-a', '--filter', `label=${label}`, '--format', `{{.Names}}\t{{.Label "${label}"}}\t{{.Status}}\t{{.Ports}}`]).out
    .split('\n').filter(Boolean).map((line) => { const [name, id, status, ports] = line.split('\t'); return { name, id, status, ports } })

export function running() {
  const forwarders = list(FORWARD_LABEL)
  return list(MOCK_LABEL).map((mock) => ({
    ...mock,
    exposed: [mock, ...forwarders.filter((f) => f.id === mock.id)].flatMap((c) => c.ports.split(', ').filter((p) => p.includes('->'))),
  }))
}

export const hasImage = (image) => docker(['image', 'inspect', image], { allowFailure: true }).ok
export const pull = (image) => docker(['pull', image], { show: true })
export const removeImage = (image) => docker(['rmi', image])
export const logs = (id) => { const { out, err } = docker(['logs', '--tail', '25', containerName(id)], { allowFailure: true }); return `${out}\n${err}`.trim() }

export function removeContainer(id) {
  for (const name of [...list(FORWARD_LABEL).filter((f) => f.id === id).map((f) => f.name), containerName(id)]) docker(['rm', '-f', '-v', name], { allowFailure: true })
  // Docker refuses while anything is still attached, which is the behavior we want.
  docker(['network', 'rm', NETWORK], { allowFailure: true })
}

const hostUrl = (name, port) => {
  const { out } = docker(['port', name, `${port}/tcp`], { allowFailure: true })
  return out ? out.split('\n')[0].replace('127.0.0.1', 'http://localhost') : undefined
}
export const url = (id, port) => hostUrl(containerName(id), port) ?? hostUrl(forwarderName(id, port), port)

// Docker cannot publish a port on a running container, so a forwarder on the same network does it.
export function expose(id, port, hostPort = '') {
  if (!hasImage(FORWARD_IMAGE)) pull(FORWARD_IMAGE)
  const name = forwarderName(id, port)
  docker(['rm', '-f', name], { allowFailure: true })
  try {
    docker(['run', '-d', '--name', name, '--label', `${FORWARD_LABEL}=${id}`, '--network', NETWORK, '-p', `127.0.0.1:${hostPort}:${port}`,
      FORWARD_IMAGE, `tcp-listen:${port},fork,reuseaddr`, `tcp-connect:${id}:${port}`])
  } catch (err) { unexpose(id, port); throw err }
  return hostUrl(name, port)
}
export const unexpose = (id, port) => docker(['rm', '-f', forwarderName(id, port)], { allowFailure: true })

async function waitUntilReady(id, address) {
  const deadline = Date.now() + 120_000
  while (Date.now() < deadline) {
    if (!docker(['ps', '-q', '--filter', `name=^${containerName(id)}$`]).out) throw new Error(`${id} exited during startup:\n${logs(id)}`)
    try { await fetch(address, { signal: AbortSignal.timeout(2000) }); return } catch { await new Promise((r) => setTimeout(r, 500)) }
  }
  throw new Error(`${id} did not answer on ${address} within 120s:\n${logs(id)}`)
}

export async function start(id, { image, port, command = [], setup }, { hostPort = '', internal = false } = {}) {
  if (!docker(['network', 'inspect', NETWORK], { allowFailure: true }).ok) docker(['network', 'create', NETWORK])
  const publish = internal ? [] : ['-p', `127.0.0.1:${hostPort}:${port}`]
  docker(['run', '-d', '--name', containerName(id), '--label', `${MOCK_LABEL}=${id}`, '--network', NETWORK, '--network-alias', id, ...publish, image, ...command])
  // An internal mock is exposed only while it starts, so it can be checked and set up.
  const address = internal ? expose(id, port) : url(id, port)
  await waitUntilReady(id, address)
  await setup?.(address)
  if (internal) unexpose(id, port)
}
