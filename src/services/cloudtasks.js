import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  const location = 'projects/faykstack/locations/us-central1'
  await api('POST', `/v2/${location}/queues`, { name: `${location}/queues/queue`, rateLimits: { maxConcurrentDispatches: 7 } })
  assert.equal((await api('GET', `/v2/${location}/queues/queue`)).rateLimits.maxConcurrentDispatches, 7)
}

export default {
  cloud: 'gcp',
  title: 'Cloud Tasks',
  covers: ['cloudtasks'],
  image: 'floci/floci-gcp:latest',
  license: 'MIT',
  port: 4588,
  env: (url) => ({ CLOUDSDK_API_ENDPOINT_OVERRIDES_CLOUDTASKS: `${url}/` }),
  probe,
}
