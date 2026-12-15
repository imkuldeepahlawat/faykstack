import assert from 'node:assert/strict'
import { azureStorage, connectionString } from '../azure.js'

async function probe(url) {
  const call = azureStorage(url, 'Queue')
  await call('PUT', '/queue')
  await call('POST', '/queue/messages', { body: '<QueueMessage><MessageText>hello</MessageText></QueueMessage>', type: 'application/xml' })
  assert.match(await call('GET', '/queue/messages'), /<MessageText>hello<\/MessageText>/)
}

export default {
  cloud: 'azure',
  title: 'Queue Storage',
  covers: ['storage'],
  image: 'mcr.microsoft.com/azure-storage/azurite:latest',
  license: 'MIT',
  port: 10001,
  command: ['azurite-queue', '--queueHost', '0.0.0.0', '--skipApiVersionCheck'],
  env: (url) => ({ AZURE_STORAGE_CONNECTION_STRING: connectionString(url, 'Queue') }),
  probe,
}
