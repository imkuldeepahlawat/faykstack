import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'

// Azurite's published development account, the same for every install.
const ACCOUNT = 'devstoreaccount1'
const KEY = 'Eby8vdM02xNOcqFlqUwJPLlmEtlCDXJ1OUzFT50uSRZ6IFsuFq2UVErCz4I6tq/K1SZFPTOtr/KBHBeksoGMGw=='
const connectionString = (url) => `DefaultEndpointsProtocol=http;AccountName=${ACCOUNT};AccountKey=${KEY};BlobEndpoint=${url}/${ACCOUNT};`

async function probe(url) {
  const call = async (method, path, query = {}, body = '', extra = {}) => {
    const headers = { 'x-ms-date': new Date().toUTCString(), 'x-ms-version': '2021-12-02', ...extra }
    const canonicalHeaders = Object.keys(headers).sort().map((k) => `${k}:${headers[k]}\n`).join('')
    const canonicalQuery = Object.keys(query).sort().map((k) => `\n${k}:${query[k]}`).join('')
    const type = body ? 'text/plain' : ''
    const toSign = `${method}\n\n\n${body.length || ''}\n\n${type}\n\n\n\n\n\n\n${canonicalHeaders}/${ACCOUNT}/${ACCOUNT}${path}${canonicalQuery}`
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
  await call('PUT', '/container', { restype: 'container' })
  await call('PUT', '/container/k', {}, 'hello', { 'x-ms-blob-type': 'BlockBlob' })
  assert.equal(await call('GET', '/container/k'), 'hello')
}

export default {
  cloud: 'azure',
  title: 'Blob Storage',
  covers: ['storage'],
  image: 'mcr.microsoft.com/azure-storage/azurite:latest',
  license: 'MIT',
  port: 10000,
  command: ['azurite-blob', '--blobHost', '0.0.0.0', '--skipApiVersionCheck'],
  env: (url) => ({ AZURE_STORAGE_CONNECTION_STRING: connectionString(url) }),
  probe,
}
