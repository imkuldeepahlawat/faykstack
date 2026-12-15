import assert from 'node:assert/strict'
import { resourceGroup } from '../azure.js'

async function probe(url) {
  const call = await resourceGroup(url)
  await call('PUT', '/providers/Microsoft.EventGrid/topics/topic', '2022-06-15', { location: 'eastus', tags: { v: 'hello' } })
  assert.equal((await call('GET', '/providers/Microsoft.EventGrid/topics/topic', '2022-06-15')).tags.v, 'hello')
}

export default {
  cloud: 'azure',
  title: 'Event Grid management API',
  covers: ['eventgrid'],
  image: 'floci/floci-az:latest',
  license: 'MIT',
  port: 4577,
  env: (url) => ({ AZURE_RESOURCE_MANAGER_URL: url }),
  probe,
}
