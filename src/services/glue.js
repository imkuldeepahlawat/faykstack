import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('glue', 'create-database', '--database-input', 'Name=database,Description=hello')
  assert.equal((await aws('glue', 'get-database', '--name', 'database')).Database.Description, 'hello')
}

export default {
  cloud: 'aws',
  title: 'Glue Data Catalog',
  covers: ['glue'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'GLUE'),
  probe,
}
