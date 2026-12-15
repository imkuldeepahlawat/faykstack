import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('rds', 'create-db-instance', '--db-instance-identifier', 'database', '--db-instance-class', 'db.t3.micro', '--engine', 'postgres', '--allocated-storage', '20', '--master-username', 'root', '--master-user-password', 'password123')
  const { DBInstances } = await aws('rds', 'describe-db-instances', '--db-instance-identifier', 'database')
  assert.equal(DBInstances[0].Engine, 'postgres')
}

export default {
  cloud: 'aws',
  title: 'RDS management API',
  covers: ['rds'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'RDS'),
  probe,
}
