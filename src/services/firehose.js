import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('s3api', 'create-bucket', '--bucket', 'bucket')
  await aws('firehose', 'create-delivery-stream', '--delivery-stream-name', 'stream', '--s3-destination-configuration', 'RoleARN=arn:aws:iam::123456789012:role/role,BucketARN=arn:aws:s3:::bucket')
  await aws('firehose', 'put-record', '--delivery-stream-name', 'stream', '--record', `Data=${Buffer.from('hello').toString('base64')}`)
  assert.equal((await aws('s3api', 'list-objects-v2', '--bucket', 'bucket')).Contents[0].Size, 5)
}

export default {
  cloud: 'aws',
  title: 'Data Firehose',
  covers: ['firehose'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'FIREHOSE'),
  probe,
}
