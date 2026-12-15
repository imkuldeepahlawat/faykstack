# faykstack

A Node.js CLI that runs local mocks of AWS, GCP and Azure services from Docker images, so you can develop and test without a cloud account.

## Mocks

Each mock below passed `f7k test`, which writes data to the running container and reads it back.

<!-- mocks -->
| Cloud | Mock | Service | Docker image | License |
|---|---|---|---|---|
| aws | `acm` | Certificate Manager | `motoserver/moto:latest` | Apache-2.0 |
| aws | `apigateway` | API Gateway management API | `motoserver/moto:latest` | Apache-2.0 |
| aws | `athena` | Athena management API | `motoserver/moto:latest` | Apache-2.0 |
| aws | `cloudformation` | CloudFormation | `motoserver/moto:latest` | Apache-2.0 |
| aws | `cloudwatch` | CloudWatch | `motoserver/moto:latest` | Apache-2.0 |
| aws | `cognito-idp` | Cognito user pools | `motoserver/moto:latest` | Apache-2.0 |
| aws | `dynamodb` | DynamoDB | `motoserver/moto:latest` | Apache-2.0 |
| aws | `ec2` | EC2 | `motoserver/moto:latest` | Apache-2.0 |
| aws | `ecr` | ECR management API | `motoserver/moto:latest` | Apache-2.0 |
| aws | `ecs` | ECS management API | `motoserver/moto:latest` | Apache-2.0 |
| aws | `efs` | EFS management API | `motoserver/moto:latest` | Apache-2.0 |
| aws | `eks` | EKS management API | `motoserver/moto:latest` | Apache-2.0 |
| aws | `elasticache` | ElastiCache management API | `motoserver/moto:latest` | Apache-2.0 |
| aws | `elbv2` | Elastic Load Balancing management API | `motoserver/moto:latest` | Apache-2.0 |
| aws | `events` | EventBridge | `motoserver/moto:latest` | Apache-2.0 |
| aws | `firehose` | Data Firehose | `motoserver/moto:latest` | Apache-2.0 |
| aws | `glue` | Glue Data Catalog | `motoserver/moto:latest` | Apache-2.0 |
| aws | `iam` | IAM | `motoserver/moto:latest` | Apache-2.0 |
| aws | `kinesis` | Kinesis Data Streams | `motoserver/moto:latest` | Apache-2.0 |
| aws | `kms` | KMS | `nsmithuk/local-kms:latest` | MIT |
| aws | `lambda` | Lambda management API | `motoserver/moto:latest` | Apache-2.0 |
| aws | `logs` | CloudWatch Logs | `motoserver/moto:latest` | Apache-2.0 |
| aws | `moto` | Moto (many AWS services) | `motoserver/moto:latest` | Apache-2.0 |
| aws | `rds` | RDS management API | `motoserver/moto:latest` | Apache-2.0 |
| aws | `route53` | Route 53 | `motoserver/moto:latest` | Apache-2.0 |
| aws | `s3` | S3 | `motoserver/moto:latest` | Apache-2.0 |
| aws | `secretsmanager` | Secrets Manager | `motoserver/moto:latest` | Apache-2.0 |
| aws | `sesv2` | SES v2 | `motoserver/moto:latest` | Apache-2.0 |
| aws | `sns` | SNS | `motoserver/moto:latest` | Apache-2.0 |
| aws | `sqs` | SQS | `softwaremill/elasticmq-native:latest` | Apache-2.0 |
| aws | `ssm` | Systems Manager Parameter Store | `motoserver/moto:latest` | Apache-2.0 |
| aws | `stepfunctions` | Step Functions | `motoserver/moto:latest` | Apache-2.0 |
| aws | `sts` | STS | `motoserver/moto:latest` | Apache-2.0 |
| azure | `appconfiguration` | App Configuration | `floci/floci-az:latest` | MIT |
| azure | `azure-network` | Virtual Network management API | `floci/floci-az:latest` | MIT |
| azure | `azure-queue` | Queue Storage | `mcr.microsoft.com/azure-storage/azurite:latest` | MIT |
| azure | `azure-table` | Table Storage | `mcr.microsoft.com/azure-storage/azurite:latest` | MIT |
| azure | `azurite` | Blob Storage | `mcr.microsoft.com/azure-storage/azurite:latest` | MIT |
| azure | `cosmos-db` | Cosmos DB (NoSQL) | `floci/floci-az:latest` | MIT |
| azure | `eventgrid` | Event Grid management API | `floci/floci-az:latest` | MIT |
| azure | `keyvault` | Key Vault | `floci/floci-az:latest` | MIT |
| azure | `log-analytics` | Log Analytics management API | `floci/floci-az:latest` | MIT |
| azure | `managed-identity` | Managed Identity management API | `floci/floci-az:latest` | MIT |
| gcp | `bigquery` | BigQuery | `ghcr.io/goccy/bigquery-emulator:latest` | MIT |
| gcp | `cloudkms` | Cloud KMS | `floci/floci-gcp:latest` | MIT |
| gcp | `cloudscheduler` | Cloud Scheduler | `floci/floci-gcp:latest` | MIT |
| gcp | `cloudtasks` | Cloud Tasks | `floci/floci-gcp:latest` | MIT |
| gcp | `compute` | Compute Engine management API | `floci/floci-gcp:latest` | MIT |
| gcp | `dns` | Cloud DNS | `floci/floci-gcp:latest` | MIT |
| gcp | `firestore` | Firestore | `gcr.io/google.com/cloudsdktool/google-cloud-cli:emulators` | Proprietary |
| gcp | `gcp-iam` | IAM | `floci/floci-gcp:latest` | MIT |
| gcp | `logging` | Cloud Logging | `floci/floci-gcp:latest` | MIT |
| gcp | `monitoring` | Cloud Monitoring | `floci/floci-gcp:latest` | MIT |
| gcp | `pubsub` | Pub/Sub | `floci/floci-gcp:latest` | MIT |
| gcp | `secretmanager` | Secret Manager | `floci/floci-gcp:latest` | MIT |
| gcp | `spanner` | Spanner | `gcr.io/cloud-spanner-emulator/emulator:latest` | Apache-2.0 |
| gcp | `storage` | Cloud Storage | `fsouza/fake-gcs-server:latest` | BSD-2-Clause |
<!-- /mocks -->

The project prefers open source images. Only Firestore uses a proprietary one, Google's own emulator.

Most mocks run on an open source emulator: [Moto](https://github.com/getmoto/moto) for AWS, and [Floci](https://github.com/floci-io) for GCP and Azure. Mocks that share an image still run as separate containers with their own data. For AWS, use `f7k start moto` when services need to work together.

The Azure addresses that `start` prints, such as `AZURE_KEYVAULT_URL`, are for your own code to read. The Azure SDKs do not pick them up by themselves.

[SERVICES.md](SERVICES.md) lists every service the three clouds publish an API definition for. Most of them have no mock yet.

## Install

You need Node.js 20 or later and Docker. Testing the AWS mocks also needs the AWS CLI.

There is nothing to install. `npx` runs it straight from GitHub:

```sh
npx github:imkuldeepahlawat/faykstack images
npx github:imkuldeepahlawat/faykstack start s3
npx github:imkuldeepahlawat/faykstack stop s3
```

For the short `f7k` command used below, add this line to your `~/.zshrc` or `~/.bashrc`:

```sh
alias f7k='npx -y github:imkuldeepahlawat/faykstack'
```

This project is not on npm. Do not run `npx f7k`: that is an unrelated package by someone else.

## Use

```sh
f7k start dynamodb      # starts the container and prints the settings your client needs
eval "$(f7k start sqs)" # starts it and applies those settings to this shell
f7k status              # shows what is running
f7k stop dynamodb       # deletes the container, add --image to delete the image too
```

Docker picks a free port. Use `--port 8000` to choose one. Data is lost when the container is deleted.

```sh
f7k services --cloud gcp --search storage   # searches the full service list
f7k images                                  # lists the mocks
f7k test sqs                                # tests one mock
```

`test` handles one mock at a time. It pulls the image, starts it, tests it, then deletes the container and the image. It keeps an image you already had.

## Network

Every mock joins a private Docker network called `faykstack` and is reachable there by its own name, for example `http://sqs:9324`. Your own containers can join it too:

```sh
docker run --network faykstack my-app
f7k env sqs --internal        # prints the settings to use inside that network
```

By default, `start` also opens the mock's main port on localhost. You can change that:

```sh
f7k start sqs --internal      # reachable only on the private network
f7k expose sqs 9324           # opens a port on localhost, using a free port
f7k unexpose sqs 9324         # closes it again
f7k expose spanner 9010 --port 9010   # Spanner's gRPC port, used by Google's client libraries
```

`expose` works for any TCP port the container listens on. It does not check that something is listening. It runs a small forwarder container from the `alpine/socat` image. Ports open on localhost only, not to other machines on your network. The network is deleted when its last container stops.

## Add a service

Each service is one file in `src/services/`, developed on its own `service/<name>` branch.

1. Create `src/services/<name>.js`, using an existing file as the pattern.
2. Run `f7k test <name>`.
3. Run `npm run readme` to update the table above.
4. Merge the branch into `main` once the test passes.
