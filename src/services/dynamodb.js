import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  await aws('dynamodb', 'create-table', '--table-name', 'items', '--attribute-definitions', 'AttributeName=id,AttributeType=S', '--key-schema', 'AttributeName=id,KeyType=HASH', '--billing-mode', 'PAY_PER_REQUEST')
  await aws('dynamodb', 'put-item', '--table-name', 'items', '--item', '{"id":{"S":"1"},"v":{"S":"hello"}}')
  const { Item } = await aws('dynamodb', 'get-item', '--table-name', 'items', '--key', '{"id":{"S":"1"}}')
  assert.equal(Item.v.S, 'hello')
}

export default {
  cloud: 'aws',
  title: 'DynamoDB',
  covers: ['dynamodb', 'dynamodbstreams'],
  image: 'amazon/dynamodb-local:latest',
  license: 'Proprietary',
  port: 8000,
  env: (url) => awsEnv(url, 'DYNAMODB'),
  probe,
}
