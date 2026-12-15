import assert from 'node:assert/strict'
import { azureStorage, connectionString } from '../azure.js'

async function probe(url) {
  const call = azureStorage(url, 'Table')
  const json = { type: 'application/json', headers: { accept: 'application/json;odata=nometadata' } }
  await call('POST', '/Tables', { ...json, body: JSON.stringify({ TableName: 'items' }) })
  await call('POST', '/items', { ...json, body: JSON.stringify({ PartitionKey: 'p', RowKey: 'r', v: 'hello' }) })
  assert.equal(JSON.parse(await call('GET', "/items(PartitionKey='p',RowKey='r')", json)).v, 'hello')
}

export default {
  cloud: 'azure',
  title: 'Table Storage',
  covers: ['storage'],
  image: 'mcr.microsoft.com/azure-storage/azurite:latest',
  license: 'MIT',
  port: 10002,
  command: ['azurite-table', '--tableHost', '0.0.0.0', '--skipApiVersionCheck'],
  env: (url) => ({ AZURE_STORAGE_CONNECTION_STRING: connectionString(url, 'Table') }),
  probe,
}
