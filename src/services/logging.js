import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  await api('POST', '/v2/entries:write', { logName: 'projects/faykstack/logs/app', resource: { type: 'global' }, entries: [{ textPayload: 'hello' }] })
  const { entries } = await api('POST', '/v2/entries:list', { resourceNames: ['projects/faykstack'] })
  assert.equal(entries[0].textPayload, 'hello')
}

export default {
  cloud: 'gcp',
  title: 'Cloud Logging',
  covers: ['logging'],
  image: 'floci/floci-gcp:latest',
  license: 'MIT',
  port: 4588,
  env: (url) => ({ CLOUDSDK_API_ENDPOINT_OVERRIDES_LOGGING: `${url}/` }),
  probe,
}
