# RabbitMQ vs Kafka MVP Lab

A small hands-on lab for comparing RabbitMQ and Kafka as messaging choices for a minimum viable product.

The goal is not to prove which tool is universally better. The goal is to make the tradeoff visible by running both locally, sending the same kind of event through each system, and observing how the developer workflow feels.

## What This Lab Includes

- RabbitMQ with the management UI enabled.
- Kafka running as a single-node local broker.
- Node.js producers and consumers for RabbitMQ.
- Node.js producers and consumers for Kafka.
- A tiny producer benchmark for each system.
- A short decision guide in [docs/comparison.md](docs/comparison.md).

## Architecture

```text
Node producer -> RabbitMQ queue -> Node consumer

Node producer -> Kafka topic    -> Node consumer group
```

RabbitMQ uses a durable queue named `lab.events`.

Kafka uses a topic named `lab.events`. The Kafka scripts create the topic automatically if it does not already exist.

## Requirements

- Docker Desktop
- Node.js 20 LTS recommended
- npm

Node.js 23 may print `TimeoutNegativeWarning` with KafkaJS. The lab still works, but Node.js 20 LTS gives a cleaner experience.

## Project Structure

```text
.
├── docker-compose.yml
├── docs/
│   └── comparison.md
├── src/
│   ├── benchmark.js
│   ├── config.js
│   ├── kafka-consumer.js
│   ├── kafka-producer.js
│   ├── kafka-topic.js
│   ├── rabbitmq-consumer.js
│   └── rabbitmq-producer.js
├── .env.example
├── package.json
└── README.md
```

## Quick Start

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Start RabbitMQ and Kafka:

```bash
docker compose up -d
```

Check container health:

```bash
docker compose ps
```

You should see both services running. Kafka can take 20-40 seconds to become healthy on the first start.

## RabbitMQ Test

Open terminal 1:

```bash
npm run rabbit:consume
```

Open terminal 2:

```bash
MESSAGE_COUNT=5 npm run rabbit:produce
```

Expected consumer output:

```text
RabbitMQ consumed msg-1: lab.message.created
RabbitMQ consumed msg-2: lab.message.created
RabbitMQ consumed msg-3: lab.message.created
RabbitMQ consumed msg-4: lab.message.created
RabbitMQ consumed msg-5: lab.message.created
```

RabbitMQ management UI:

```text
URL:      http://localhost:15672
Username: guest
Password: guest
```

## Kafka Test

Open terminal 1:

```bash
npm run kafka:consume
```

Open terminal 2:

```bash
MESSAGE_COUNT=5 npm run kafka:produce
```

Expected consumer output:

```text
Kafka consumed msg-1: lab.message.created
Kafka consumed msg-2: lab.message.created
Kafka consumed msg-3: lab.message.created
Kafka consumed msg-4: lab.message.created
Kafka consumed msg-5: lab.message.created
```

Kafka consumers may also replay previous messages because Kafka stores events in a log and the consumer subscribes with `fromBeginning: true`.

## Simple Benchmarks

Run:

```bash
MESSAGE_COUNT=1000 npm run bench:rabbit
MESSAGE_COUNT=1000 npm run bench:kafka
```

Example output:

```text
rabbit: 1000 messages in 20.1ms (49751 msg/s)
kafka: 1000 messages in 34.7ms (28818 msg/s)
```

These scripts are intentionally small. Treat the output as a local learning signal, not a production benchmark.

## Configuration

The scripts read these environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `RABBITMQ_URL` | `amqp://localhost:5672` | RabbitMQ connection URL |
| `RABBITMQ_QUEUE` | `lab.events` | RabbitMQ queue name |
| `KAFKA_BROKERS` | `localhost:9092` | Comma-separated Kafka brokers |
| `KAFKA_TOPIC` | `lab.events` | Kafka topic name |
| `KAFKA_GROUP_ID` | `lab-consumers` | Kafka consumer group |
| `MESSAGE_COUNT` | `10` | Number of messages to publish |

## MVP Decision Guide

Choose RabbitMQ when your MVP needs:

- Background jobs.
- Command processing.
- Work queues.
- Retry-oriented service handoffs.
- Flexible routing with queues and exchanges.

Choose Kafka when your MVP needs:

- Durable event history.
- Replayable streams.
- Independent consumer groups.
- Analytics or audit pipelines.
- Multiple services reading the same event stream at different times.

Short version:

```text
RabbitMQ = excellent broker for work distribution.
Kafka    = excellent event log for durable streams.
```

## Useful Commands

Show running services:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f rabbitmq
docker compose logs -f kafka
```

List Kafka topics:

```bash
docker exec lab-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list
```

Stop services:

```bash
docker compose down
```

Remove containers and local broker data:

```bash
docker compose down -v
```

## Troubleshooting

### Kafka image cannot be pulled

This lab uses the official Apache Kafka image:

```yaml
image: apache/kafka:3.7.2
```

If Docker has stale metadata, run:

```bash
docker compose pull
docker compose up -d --force-recreate
```

### Kafka is still starting

Kafka may show `health: starting` for a short time:

```bash
docker compose ps
```

Wait a bit, then check again.

### Kafka consumer shows old messages

That is expected. Kafka keeps messages in a log, and this lab consumes from the beginning so replay behavior is visible.

To reset the local lab completely:

```bash
docker compose down -v
docker compose up -d
```

### Node prints `TimeoutNegativeWarning`

If you are using Node.js 23, KafkaJS may print:

```text
TimeoutNegativeWarning: ... is a negative number.
```

Use Node.js 20 LTS for the cleanest local run:

```bash
nvm install 20
nvm use 20
npm install
```

## License

MIT
