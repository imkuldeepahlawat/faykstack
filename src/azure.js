// Clients for the Azure mocks. Azurite checks request signatures like real Azure Storage.
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { rest } from './clients.js'

// Azurite's published development account, the same for every install.
const ACCOUNT = 'devstoreaccount1'
const KEY = 'Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw=='

// `kind` is Blob, Queue or Table.
export const connectionString = (url, kind) =>
  `DefaultEndpointsProtocol=http;AccountName=${ACCOUNT};AccountKey=${KEY};${kind}Endpoint=${url}/${ACCOUNT};`

const msHeaders = (headers) => Object.keys(headers).filter((k) => k.startsWith('x-ms-')).sort().map((k) => `${k}:${headers[k]}\n`).join('')

export const azureStorage = (url, kind) => async (method, path, { query = {}, body = '', type = body && 'text/plain', headers: extra = {} } = {}) => {
  const headers = { 'x-ms-date': new Date().toUTCString(), 'x-ms-version': '2021-12-02', ...extra }
  const resource = `/${ACCOUNT}/${ACCOUNT}${path}`
  const toSign = kind === 'Table'
    ? `${method}\n\n${type}\n${headers['x-ms-date']}\n${resource}`
    : `${method}\n\n\n${body.length || ''}\n\n${type}\n\n\n\n\n\n\n${msHeaders(headers)}${resource}${Object.keys(query).sort().map((k) => `\n${k}:${query[k]}`).join('')}`
  const signature = createHmac('sha256', Buffer.from(KEY, 'base64')).update(toSign).digest('base64')
  const res = await fetch(`${url}/${ACCOUNT}${path}?${new URLSearchParams(query)}`, {
    method,
    headers: { ...headers, ...(type && { 'content-type': type }), authorization: `SharedKey ${ACCOUNT}:${signature}` },
    body: body || undefined,
  })
  const text = await res.text()
  assert.ok(res.ok, `${method} ${path} returned ${res.status}: ${text.slice(0, 300)}`)
  return text
}

// Creates a resource group, then calls Azure Resource Manager inside it.
export async function resourceGroup(url) {
  const api = rest(url, { authorization: 'Bearer test' })
  const group = '/subscriptions/00000000-0000-0000-0000-000000000001/resourceGroups/group'
  await api('PUT', `${group}?api-version=2021-04-01`, { location: 'eastus' })
  return (method, path, version, body) => api(method, `${group}${path}?api-version=${version}`, body)
}
