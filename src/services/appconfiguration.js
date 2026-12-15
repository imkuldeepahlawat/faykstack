import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(`${url}/devstoreaccount1-appconfig`, { authorization: 'Bearer test' })
  await api('PUT', '/kv/key?api-version=2023-11-01', { value: 'hello' })
  assert.equal((await api('GET', '/kv/key?api-version=2023-11-01')).value, 'hello')
}

export default {
  cloud: 'azure',
  title: 'App Configuration',
  covers: ['appconfiguration'],
  image: 'floci/floci-az:latest',
  license: 'MIT',
  port: 4577,
  env: (url) => ({ AZURE_APPCONFIG_ENDPOINT: `${url}/devstoreaccount1-appconfig` }),
  probe,
}
