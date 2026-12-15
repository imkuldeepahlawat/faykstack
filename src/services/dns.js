import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  const zones = '/dns/v1/projects/faykstack/managedZones'
  await api('POST', zones, { name: 'zone', dnsName: 'example.com.', description: 'hello' })
  assert.equal((await api('GET', `${zones}/zone`)).dnsName, 'example.com.')
}

export default {
  cloud: 'gcp',
  title: 'Cloud DNS',
  covers: ['dns'],
  image: 'floci/floci-gcp:latest',
  license: 'MIT',
  port: 4588,
  env: (url) => ({ CLOUDSDK_API_ENDPOINT_OVERRIDES_DNS: `${url}/` }),
  probe,
}
