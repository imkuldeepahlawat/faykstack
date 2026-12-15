import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('secretsmanager', 'create-secret', '--name', 'secret', '--secret-string', 'hello')
  assert.equal((await aws('secretsmanager', 'get-secret-value', '--secret-id', 'secret')).SecretString, 'hello')
}

export default {
  cloud: 'aws',
  title: 'Secrets Manager',
  covers: ['secretsmanager'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'SECRETS_MANAGER'),
  probe,
}
