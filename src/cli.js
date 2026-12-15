#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import * as docker from './docker.js'
import { MOCKS } from './mocks.js'

const USAGE = `faykstack: run local mocks of AWS, GCP and Azure services from Docker images

  f7k services [--cloud aws|gcp|azure] [--search text] [--json]
  f7k images                              list the mocks that can be started
  f7k start <mock> [--port n | --internal] start a mock and print client settings
  f7k env <mock> [--internal]             print client settings again
  f7k expose <mock> <port> [--port n]     open any port of a running mock on localhost
  f7k unexpose <mock> <port>              close a port opened with expose
  f7k stop <mock> [--image]               delete the container, and its image with --image
  f7k status                              list started mocks and their ports
  f7k test <mock>                         pull, start, test, then delete what it pulled

Mocks share the Docker network "${docker.NETWORK}" and reach each other by name.
--port picks the localhost port. --internal means reachable only on that network.`

const { values: flags, positionals: [command, id, portArg] } = parseArgs({
  allowPositionals: true,
  options: { cloud: { type: 'string' }, search: { type: 'string' }, json: { type: 'boolean' }, image: { type: 'boolean' }, port: { type: 'string' }, internal: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } },
})

function mock() {
  if (!Object.hasOwn(MOCKS, id ?? '')) throw new Error(`unknown mock "${id ?? ''}". Choose one of: ${Object.keys(MOCKS).join(', ')}`)
  return MOCKS[id]
}
function portNumber(text) {
  if (!/^\d+$/.test(text ?? '') || +text < 1 || +text > 65535) throw new Error(`"${text ?? ''}" is not a port number`)
  return text
}
function requireStarted() {
  docker.requireDaemon()
  if (!docker.running().some((c) => c.id === id)) throw new Error(`${id} is not started. Run: f7k start ${id}`)
}
const internalUrl = (spec) => `http://${id}:${spec.port}`
const printSettings = (spec, url) => { for (const [key, value] of Object.entries(spec.env(url))) console.log(`export ${key}='${value}'`) }
const table = (rows) => {
  const widths = rows[0]?.map((_, i) => Math.max(...rows.map((r) => r[i].length))) ?? []
  for (const row of rows) console.log(row.map((cell, i) => cell.padEnd(widths[i])).join('  ').trimEnd())
}

const COMMANDS = {
  services() {
    const all = JSON.parse(readFileSync(new URL('../catalog/services.json', import.meta.url), 'utf8'))
    const text = flags.search?.toLowerCase()
    const found = all.filter((s) => (!flags.cloud || s.cloud === flags.cloud) && (!text || `${s.id} ${s.name}`.toLowerCase().includes(text)))
    if (flags.json) return console.log(JSON.stringify(found, null, 2))
    const mocks = (s) => Object.entries(MOCKS).filter(([, m]) => m.cloud === s.cloud && m.covers.includes(s.id)).map(([name]) => name).join(', ')
    table(found.map((s) => [s.cloud, s.id, s.name, s.detail, mocks(s) && `mock: ${mocks(s)}`]))
    console.error(`${found.length} services`)
  },
  images() {
    table(Object.entries(MOCKS).map(([name, m]) => [m.cloud, name, m.image]))
  },
  async start() {
    const spec = mock()
    if (flags.internal && flags.port) throw new Error('use either --port or --internal')
    const hostPort = flags.port && portNumber(flags.port)
    docker.requireDaemon()
    if (docker.running().some((c) => c.id === id)) throw new Error(`${id} already exists. Run: f7k stop ${id}`)
    if (!docker.hasImage(spec.image)) docker.pull(spec.image)
    try { await docker.start(id, spec, { hostPort, internal: flags.internal }) } catch (err) { docker.removeContainer(id); throw err }
    COMMANDS.env()
  },
  env() {
    const spec = mock()
    requireStarted()
    const url = flags.internal ? internalUrl(spec) : docker.url(id, spec.port)
    if (!url) throw new Error(`${id} is internal. Use --internal, or run: f7k expose ${id} ${spec.port}`)
    printSettings(spec, url)
  },
  expose() {
    mock()
    const port = portNumber(portArg)
    const hostPort = flags.port && portNumber(flags.port)
    requireStarted()
    console.log(`${id}:${port} is open on ${docker.expose(id, port, hostPort).replace('http://', '')}`)
  },
  unexpose() {
    mock()
    const port = portNumber(portArg)
    requireStarted()
    if (!docker.unexpose(id, port).out) throw new Error(`port ${port} of ${id} was not opened with expose`)
    console.log(`closed ${id}:${port}`)
  },
  stop() {
    const spec = mock()
    docker.requireDaemon()
    docker.removeContainer(id)
    if (flags.image && docker.hasImage(spec.image)) docker.removeImage(spec.image)
    console.log(`deleted ${id}`)
  },
  status() {
    docker.requireDaemon()
    table(docker.running().map((c) => [c.id, c.status, `network: ${c.id}:${MOCKS[c.id]?.port ?? '?'}`, `localhost: ${c.exposed.join(', ') || 'not exposed'}`]))
  },
  async test() {
    const spec = mock()
    docker.requireDaemon()
    const others = docker.running().map((c) => c.id)
    if (others.length) throw new Error(`tests run one mock at a time. Stop first: ${others.join(', ')}`)
    const wasPresent = docker.hasImage(spec.image)
    const cleanup = () => {
      docker.removeContainer(id)
      if (!wasPresent && docker.hasImage(spec.image)) docker.removeImage(spec.image)
    }
    const interrupted = () => { cleanup(); process.exit(130) }
    process.once('SIGINT', interrupted)
    process.once('SIGTERM', interrupted)
    try {
      if (!wasPresent) docker.pull(spec.image)
      await docker.start(id, spec)
      const url = docker.url(id, spec.port)
      try { await spec.probe(url) } catch (err) { throw new Error(`${id} FAILED: ${err.message}\n${docker.logs(id)}`) }
      console.log(`${id} PASSED`)
    } finally {
      cleanup()
    }
    console.log(`deleted container${wasPresent ? '; kept image, it was here before the test' : ' and image'}`)
  },
}

try {
  if (flags.help || !command) console.log(USAGE)
  else if (!Object.hasOwn(COMMANDS, command)) throw new Error(`unknown command "${command}"\n\n${USAGE}`)
  else await COMMANDS[command]()
} catch (err) {
  console.error(err.message)
  process.exitCode = 1
}
