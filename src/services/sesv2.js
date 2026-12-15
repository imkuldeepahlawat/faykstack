import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('sesv2', 'create-email-identity', '--email-identity', 'app@example.com')
  assert.equal((await aws('sesv2', 'get-email-identity', '--email-identity', 'app@example.com')).IdentityType, 'EMAIL_ADDRESS')
}

export default {
  cloud: 'aws',
  title: 'SES v2',
  covers: ['sesv2'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'SESV2'),
  probe,
}
