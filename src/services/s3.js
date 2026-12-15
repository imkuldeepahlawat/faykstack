import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('s3api', 'create-bucket', '--bucket', 'bucket')
  await aws('s3api', 'put-object', '--bucket', 'bucket', '--key', 'k', '--content-type', 'text/hello')
  assert.equal((await aws('s3api', 'head-object', '--bucket', 'bucket', '--key', 'k')).ContentType, 'text/hello')
}

export default {
  cloud: 'aws',
  title: 'S3',
  covers: ['s3'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'S3'),
  probe,
}
