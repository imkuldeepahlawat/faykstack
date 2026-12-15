import assert from 'node:assert/strict'
import dynamodb from './dynamodb.js'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  await dynamodb.probe(url)
  const aws = awsCli(url)
  await aws('s3api', 'create-bucket', '--bucket', 'bucket')
  assert.deepEqual((await aws('s3api', 'list-buckets')).Buckets.map((b) => b.Name), ['bucket'])
  await aws('secretsmanager', 'create-secret', '--name', 's', '--secret-string', 'hello')
  assert.equal((await aws('secretsmanager', 'get-secret-value', '--secret-id', 's')).SecretString, 'hello')
  await aws('iam', 'create-user', '--user-name', 'u')
  assert.equal((await aws('iam', 'get-user', '--user-name', 'u')).User.UserName, 'u')
}

export default {
  cloud: 'aws',
  title: 'Moto (many AWS services)',
  covers: ['dynamodb', 's3', 'secretsmanager', 'iam'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url),
  probe,
}
