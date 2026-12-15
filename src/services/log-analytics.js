import assert from 'node:assert/strict'
import { resourceGroup } from '../azure.js'

async function probe(url) {
  const call = await resourceGroup(url)
  await call('PUT', '/providers/Microsoft.OperationalInsights/workspaces/workspace', '2022-10-01', { location: 'eastus', properties: { retentionInDays: 45 } })
  assert.equal((await call('GET', '/providers/Microsoft.OperationalInsights/workspaces/workspace', '2022-10-01')).properties.retentionInDays, 45)
}

export default {
  cloud: 'azure',
  title: 'Log Analytics management API',
  covers: ['operationalinsights'],
  image: 'floci/floci-az:latest',
  license: 'MIT',
  port: 4577,
  env: (url) => ({ AZURE_RESOURCE_MANAGER_URL: url }),
  probe,
}
