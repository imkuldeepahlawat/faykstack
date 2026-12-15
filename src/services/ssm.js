import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('ssm', 'put-parameter', '--name', '/app/key', '--value', 'hello', '--type', 'SecureString')
  assert.equal((await aws('ssm', 'get-parameter', '--name', '/app/key', '--with-decryption')).Parameter.Value, 'hello')
}

export default {
  cloud: 'aws',
  title: 'Systems Manager Parameter Store',
  covers: ['ssm'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'SSM'),
  probe,
}
