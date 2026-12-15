import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const { Role } = await aws('iam', 'create-role', '--role-name', 'role', '--assume-role-policy-document', '{"Version":"2012-10-17","Statement":[]}')
  const dir = mkdtempSync(join(tmpdir(), 'faykstack-'))
  try {
    const emptyZip = join(dir, 'code.zip')
    writeFileSync(emptyZip, Buffer.concat([Buffer.from('PK\x05\x06'), Buffer.alloc(18)]))
    await aws('lambda', 'create-function', '--function-name', 'fn', '--runtime', 'nodejs22.x', '--handler', 'index.handler', '--role', Role.Arn, '--zip-file', `fileb://${emptyZip}`)
  } finally {
    rmSync(dir, { recursive: true })
  }
  assert.equal((await aws('lambda', 'get-function', '--function-name', 'fn')).Configuration.Handler, 'index.handler')
}

export default {
  cloud: 'aws',
  title: 'Lambda management API',
  covers: ['lambda'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'LAMBDA'),
  probe,
}
