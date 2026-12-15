import assert from 'node:assert/strict'
import { awsCli, awsEnv } from '../clients.js'

async function probe(url) {
  const aws = awsCli(url)
  const { Vpc } = await aws('ec2', 'create-vpc', '--cidr-block', '10.9.0.0/16')
  const { GroupId } = await aws('ec2', 'create-security-group', '--group-name', 'group', '--description', 'hello', '--vpc-id', Vpc.VpcId)
  const { SecurityGroups } = await aws('ec2', 'describe-security-groups', '--group-ids', GroupId)
  assert.equal(SecurityGroups[0].Description, 'hello')
  assert.equal(SecurityGroups[0].VpcId, Vpc.VpcId)
}

export default {
  cloud: 'aws',
  title: 'EC2',
  covers: ['ec2'],
  image: 'motoserver/moto:latest',
  license: 'Apache-2.0',
  port: 5000,
  env: (url) => awsEnv(url, 'EC2'),
  probe,
}
