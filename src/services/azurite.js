import assert from 'node:assert/strict'
import { azureStorage, connectionString } from '../azure.js'

async function probe(url) {
  const call = azureStorage(url, 'Blob')
  await call('PUT', '/container', { query: { restype: 'container' } })
  await call('PUT', '/container/k', { body: 'hello', headers: { 'x-ms-blob-type': 'BlockBlob' } })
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
  env: (url) => ({ AZURE_STORAGE_CONNECTION_STRING: connectionString(url, 'Blob') }),
  probe,
}
