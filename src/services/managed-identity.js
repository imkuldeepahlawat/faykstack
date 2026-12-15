import assert from 'node:assert/strict'
import { resourceGroup } from '../azure.js'

async function probe(url) {
  const call = await resourceGroup(url)
  await call('PUT', '/providers/Microsoft.ManagedIdentity/userAssignedIdentities/identity', '2023-01-31', { location: 'eastus', tags: { v: 'hello' } })
  assert.equal((await call('GET', '/providers/Microsoft.ManagedIdentity/userAssignedIdentities/identity', '2023-01-31')).tags.v, 'hello')
}

export default {
  cloud: 'azure',
  title: 'Managed Identity management API',
  covers: ['msi'],
  image: 'floci/floci-az:latest',
  license: 'MIT',
  port: 4577,
  env: (url) => ({ AZURE_RESOURCE_MANAGER_URL: url }),
  probe,
}
