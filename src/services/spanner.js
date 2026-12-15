import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  await api('POST', '/v1/projects/faykstack/instances', { instanceId: 'test-instance', instance: { config: 'projects/faykstack/instanceConfigs/emulator-config', displayName: 'hello', nodeCount: 1 } })
  assert.equal((await api('GET', '/v1/projects/faykstack/instances/test-instance')).displayName, 'hello')
}

export default {
  cloud: 'gcp',
  title: 'Spanner',
  covers: ['spanner'],
  image: 'gcr.io/cloud-spanner-emulator/emulator:latest',
  license: 'Apache-2.0',
  port: 9020,
  env: (url) => ({ CLOUDSDK_API_ENDPOINT_OVERRIDES_SPANNER: `${url}/` }),
  probe,
}
