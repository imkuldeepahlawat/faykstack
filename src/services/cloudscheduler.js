import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  const location = 'projects/faykstack/locations/us-central1'
  await api('POST', `/v1/${location}/jobs`, { name: `${location}/jobs/job`, schedule: '0 0 1 1 *', timeZone: 'UTC', httpTarget: { uri: 'http://example.com/' } })
  assert.equal((await api('GET', `/v1/${location}/jobs/job`)).schedule, '0 0 1 1 *')
}

export default {
  cloud: 'gcp',
  title: 'Cloud Scheduler',
  covers: ['cloudscheduler'],
  image: 'floci/floci-gcp:latest',
  license: 'MIT',
  port: 4588,
  env: (url) => ({ CLOUDSDK_API_ENDPOINT_OVERRIDES_CLOUDSCHEDULER: `${url}/` }),
  probe,
}
