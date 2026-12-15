// Helpers shared by the service files.
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)

export const awsCli = (url) => async (...args) => {
  const env = { ...process.env, AWS_ACCESS_KEY_ID: 'test', AWS_SECRET_ACCESS_KEY: 'test', AWS_CONFIG_FILE: '/dev/null', AWS_SHARED_CREDENTIALS_FILE: '/dev/null', AWS_PAGER: '' }
  delete env.AWS_PROFILE
  delete env.AWS_SESSION_TOKEN
  const { stdout } = await run('aws', ['--endpoint-url', url, '--region', 'us-east-1', '--output', 'json', ...args], { env, timeout: 60_000 })
  return stdout.trim() ? JSON.parse(stdout) : {}
}

export const rest = (url, extra = {}) => async (method, path, body) => {
  const res = await fetch(url + path, {
    method,
    headers: { ...(body !== undefined && { 'content-type': typeof body === 'string' ? 'text/plain' : 'application/json' }), ...extra },
    body: body === undefined || typeof body === 'string' ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  })
  const text = await res.text()
  assert.ok(res.ok, `${method} ${path} returned ${res.status}: ${text.slice(0, 300)}`)
  try { return JSON.parse(text) } catch { return text }
}

// With a suffix, only that service is redirected. Without one, all AWS traffic is.
export const awsEnv = (url, suffix) => ({
  [suffix ? `AWS_ENDPOINT_URL_${suffix}` : 'AWS_ENDPOINT_URL']: url,
  AWS_ACCESS_KEY_ID: 'test',
  AWS_SECRET_ACCESS_KEY: 'test',
  AWS_REGION: 'us-east-1',
  AWS_DEFAULT_REGION: 'us-east-1',
})

export const gcloudEmulator = (name, port) =>
  ['gcloud', 'beta', 'emulators', name, 'start', `--host-port=0.0.0.0:${port}`, '--project=faykstack']
