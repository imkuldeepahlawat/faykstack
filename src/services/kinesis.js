import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const stream = ['--stream-name', 'stream']
  const Data = Buffer.from('hello').toString('base64')
  await aws('kinesis', 'create-stream', ...stream, '--shard-count', '1')
  const { ShardId } = await aws('kinesis', 'put-record', ...stream, '--partition-key', 'p', '--data', Data)
  const { ShardIterator } = await aws('kinesis', 'get-shard-iterator', ...stream, '--shard-id', ShardId, '--shard-iterator-type', 'TRIM_HORIZON')
  assert.equal((await aws('kinesis', 'get-records', '--shard-iterator', ShardIterator)).Records[0].Data, Data)
}

export default {
  cloud: 'aws',
  title: 'Kinesis Data Streams',
  covers: ['kinesis'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'KINESIS'),
  probe,
}
