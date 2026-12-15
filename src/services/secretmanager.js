import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  const secrets = '/v1/projects/faykstack/secrets'
  const data = Buffer.from('hello').toString('base64')
  await api('POST', `${secrets}?secretId=secret`, { replication: { automatic: {} } })
  await api('POST', `${secrets}/secret:addVersion`, { payload: { data } })
  assert.equal((await api('GET', `${secrets}/secret/versions/latest:access`)).payload.data, data)
}

export default {
  cloud: 'gcp',
  title: 'Secret Manager',
  covers: ['secretmanager'],
  image: 'floci/floci-gcp:latest',
  license: 'MIT',
  port: 4588,
  env: (url) => ({ CLOUDSDK_API_ENDPOINT_OVERRIDES_SECRETMANAGER: `${url}/` }),
  probe,
}
