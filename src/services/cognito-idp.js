import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const { UserPool } = await aws('cognito-idp', 'create-user-pool', '--pool-name', 'pool')
  const user = ['--user-pool-id', UserPool.Id, '--username', 'user']
  await aws('cognito-idp', 'admin-create-user', ...user)
  assert.equal((await aws('cognito-idp', 'admin-get-user', ...user)).Username, 'user')
}

export default {
  cloud: 'aws',
  title: 'Cognito user pools',
  covers: ['cognito-idp'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'COGNITO_IDENTITY_PROVIDER'),
  probe,
}
