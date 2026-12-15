import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const { KeyMetadata } = await aws('kms', 'create-key')
  const plaintext = Buffer.from('hello').toString('base64')
  const { CiphertextBlob } = await aws('kms', 'encrypt', '--key-id', KeyMetadata.KeyId, '--plaintext', plaintext)
  assert.notEqual(CiphertextBlob, plaintext)
  const { Plaintext } = await aws('kms', 'decrypt', '--ciphertext-blob', CiphertextBlob)
  assert.equal(Plaintext, plaintext)
}

export default {
  cloud: 'aws',
  title: 'KMS',
  covers: ['kms'],
  image: 'nsmithuk/local-kms:latest',
  license: 'MIT',
  port: 8080,
  env: (url) => awsEnv(url, 'KMS'),
  probe,
}
