import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const { FileSystemId } = await aws('efs', 'create-file-system', '--creation-token', 'token', '--encrypted')
  assert.equal((await aws('efs', 'describe-file-systems', '--file-system-id', FileSystemId)).FileSystems[0].Encrypted, true)
}

export default {
  cloud: 'aws',
  title: 'EFS management API',
  covers: ['efs'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'EFS'),
  probe,
}
