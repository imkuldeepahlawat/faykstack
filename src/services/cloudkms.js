import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  const rings = '/v1/projects/faykstack/locations/global/keyRings'
  const plaintext = Buffer.from('hello').toString('base64')
  await api('POST', `${rings}?keyRingId=ring`, {})
  await api('POST', `${rings}/ring/cryptoKeys?cryptoKeyId=key`, { purpose: 'ENCRYPT_DECRYPT' })
  const { ciphertext } = await api('POST', `${rings}/ring/cryptoKeys/key:encrypt`, { plaintext })
  assert.notEqual(ciphertext, plaintext)
  assert.equal((await api('POST', `${rings}/ring/cryptoKeys/key:decrypt`, { ciphertext })).plaintext, plaintext)
}

export default {
  cloud: 'gcp',
  title: 'Cloud KMS',
  covers: ['cloudkms'],
  image: 'floci/floci-gcp:latest',
  license: 'MIT',
  port: 4588,
  env: (url) => ({ CLOUDSDK_API_ENDPOINT_OVERRIDES_CLOUDKMS: `${url}/` }),
  probe,
}
