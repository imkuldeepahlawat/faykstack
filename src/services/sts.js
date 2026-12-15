import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  assert.match((await aws('sts', 'get-caller-identity')).Account, /^\d{12}$/)
  const { AssumedRoleUser } = await aws('sts', 'assume-role', '--role-arn', 'arn:aws:iam::123456789012:role/role', '--role-session-name', 'session')
  assert.match(AssumedRoleUser.Arn, /assumed-role\/role\/session$/)
}

export default {
  cloud: 'aws',
  title: 'STS',
  covers: ['sts'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'STS'),
  probe,
}
