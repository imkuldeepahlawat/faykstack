import assert from 'node:assert/strict'
import { resourceGroup } from '../azure.js'

async function probe(url) {
  const call = await resourceGroup(url)
  await call('PUT', '/providers/Microsoft.Network/virtualNetworks/network', '2023-09-01', { location: 'eastus', properties: { addressSpace: { addressPrefixes: ['10.9.0.0/16'] } } })
  assert.equal((await call('GET', '/providers/Microsoft.Network/virtualNetworks/network', '2023-09-01')).properties.addressSpace.addressPrefixes[0], '10.9.0.0/16')
}

export default {
  cloud: 'azure',
  title: 'Virtual Network management API',
  covers: ['network'],
  image: 'floci/floci-az:latest',
  license: 'MIT',
  port: 4577,
  env: (url) => ({ AZURE_RESOURCE_MANAGER_URL: url }),
  probe,
}
