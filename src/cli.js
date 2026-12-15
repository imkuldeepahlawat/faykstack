#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import * as docker from './docker.js'
import { MOCKS } from './mocks.js'

const USAGE = `faykstack: run local mocks of AWS, GCP and Azure services from Docker images

  faykstack services [--cloud aws|gcp|azure] [--search text] [--json]
  faykstack images                list the mocks that can be started
  faykstack start <mock> [--port n] pull if needed, start, print client settings
  faykstack stop <mock> [--image] delete the container, and its image with --image
  faykstack status                list started mocks
  faykstack test <mock>           pull, start, test, then delete what it pulled`

const { values: flags, positionals: [command, id] } = parseArgs({
  allowPositionals: true,
  options: { cloud: { type: 'string' }, search: { type: 'string' }, json: { type: 'boolean' }, image: { type: 'boolean' }, port: { type: 'string' }, help: { type: 'boolean', short: 'h' } },
})

function mock() {
  if (!Object.hasOwn(MOCKS, id ?? '')) throw new Error(`unknown mock "${id ?? ''}". Choose one of: ${Object.keys(MOCKS).join(', ')}`)
  return MOCKS[id]
}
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
    docker.requireDaemon()
    if (docker.running().some((c) => c.id === id)) throw new Error(`${id} already exists. Run: faykstack stop ${id}`)
    if (!docker.hasImage(spec.image)) docker.pull(spec.image)
    let url
    try { url = await docker.start(id, spec, flags.port) } catch (err) { docker.removeContainer(id); throw err }
    for (const [key, value] of Object.entries(spec.env(url))) console.log(`export ${key}='${value}'`)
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
    table(docker.running().map((c) => [c.id, c.status, c.ports]))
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
      const url = await docker.start(id, spec)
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
