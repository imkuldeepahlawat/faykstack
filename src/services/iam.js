import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('iam', 'create-user', '--user-name', 'user')
  await aws('iam', 'create-group', '--group-name', 'group')
  await aws('iam', 'add-user-to-group', '--user-name', 'user', '--group-name', 'group')
  assert.equal((await aws('iam', 'get-group', '--group-name', 'group')).Users[0].UserName, 'user')
}

export default {
  cloud: 'aws',
  title: 'IAM',
  covers: ['iam'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'IAM'),
  probe,
}
