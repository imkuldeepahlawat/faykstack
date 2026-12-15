import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  const networks = '/compute/v1/projects/faykstack/global/networks'
  await api('POST', networks, { name: 'network', autoCreateSubnetworks: false, description: 'hello' })
  assert.equal((await api('GET', `${networks}/network`)).description, 'hello')
}

export default {
  cloud: 'gcp',
  title: 'Compute Engine management API',
  covers: ['compute'],
  image: 'floci/floci-gcp:latest',
  license: 'MIT',
  port: 4588,
  env: (url) => ({ CLOUDSDK_API_ENDPOINT_OVERRIDES_COMPUTE: `${url}/compute/v1/` }),
  probe,
}
