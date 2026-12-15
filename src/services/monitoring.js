import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  const metrics = '/v3/projects/faykstack/metricDescriptors'
  const type = 'custom.googleapis.com/errors'
  await api('POST', metrics, { type, metricKind: 'GAUGE', valueType: 'INT64', description: 'hello' })
  assert.equal((await api('GET', `${metrics}/${type}`)).description, 'hello')
}

export default {
  cloud: 'gcp',
  title: 'Cloud Monitoring',
  covers: ['monitoring'],
  image: 'floci/floci-gcp:latest',
  license: 'MIT',
  port: 4588,
  env: (url) => ({ CLOUDSDK_API_ENDPOINT_OVERRIDES_MONITORING: `${url}/` }),
  probe,
}
