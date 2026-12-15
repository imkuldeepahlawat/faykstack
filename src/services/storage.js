import assert from 'node:assert/strict'
import { rest } from '../clients.js'

async function probe(url) {
  const api = rest(url)
  await api('POST', '/storage/v1/b?project=faykstack', { name: 'bucket' })
  await api('POST', '/upload/storage/v1/b/bucket/o?uploadType=media&name=k', 'hello')
  assert.equal(await api('GET', '/storage/v1/b/bucket/o/k?alt=media'), 'hello')
}

export default {
  cloud: 'gcp',
  title: 'Cloud Storage',
  covers: ['storage'],
  image: 'fsouza/fake-gcs-server:latest',
  license: 'BSD-2-Clause',
  port: 4443,
  command: ['-scheme', 'http'],
  env: (url) => ({ STORAGE_EMULATOR_HOST: url }),
  probe,
}
