# fakestack

A Node.js CLI that runs local mocks of AWS, GCP and Azure services from Docker images, so you can develop and test without a cloud account.

## Mocks

Each mock below passed `fakestack test`, which writes data to the running container and reads it back.

<!-- mocks -->
| Cloud | Mock | Service | Docker image |
|---|---|---|---|
| aws | `dynamodb` | DynamoDB | `amazon/dynamodb-local:latest` |
| aws | `kms` | KMS | `nsmithuk/local-kms:latest` |
| aws | `moto` | Moto (many AWS services) | `motoserver/moto:latest` |
| aws | `sqs` | SQS | `softwaremill/elasticmq-native:latest` |
| aws | `stepfunctions` | Step Functions | `amazon/aws-stepfunctions-local:latest` |
| gcp | `bigquery` | BigQuery | `ghcr.io/goccy/bigquery-emulator:latest` |
| gcp | `firestore` | Firestore | `gcr.io/google.com/cloudsdktool/google-cloud-cli:emulators` |
| gcp | `pubsub` | Pub/Sub | `gcr.io/google.com/cloudsdktool/google-cloud-cli:emulators` |
| gcp | `spanner` | Spanner | `gcr.io/cloud-spanner-emulator/emulator:latest` |
| gcp | `storage` | Cloud Storage | `fsouza/fake-gcs-server:latest` |
<!-- /mocks -->

[SERVICES.md](SERVICES.md) lists every service the three clouds publish an API definition for. Most of them have no mock yet.

## Install

You need Node.js 20 or later and Docker. Testing the AWS mocks also needs the AWS CLI.

```sh
git clone https://github.com/imkuldeepahlawat/fakestack.git
cd fakestack
npm link
```

## Use

```sh
fakestack start dynamodb      # starts the container and prints the settings your client needs
eval "$(fakestack start sqs)" # starts it and applies those settings to this shell
fakestack status              # shows what is running
fakestack stop dynamodb       # deletes the container, add --image to delete the image too
```

Docker picks a free port. Use `--port 8000` to choose one. Data is lost when the container is deleted.

```sh
fakestack services --cloud gcp --search storage   # searches the full service list
fakestack images                                  # lists the mocks
fakestack test sqs                                # tests one mock
```

`test` handles one mock at a time. It pulls the image, starts it, tests it, then deletes the container and the image. It keeps an image you already had.

## Add a service

Each service is one file in `src/services/`, developed on its own `service/<name>` branch.

1. Create `src/services/<name>.js`, using an existing file as the pattern.
2. Run `fakestack test <name>`.
3. Run `npm run readme` to update the table above.
4. Merge the branch into `main` once the test passes.
