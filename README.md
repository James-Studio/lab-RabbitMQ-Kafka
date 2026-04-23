# RabbitMQ vs Kafka MVP Lab

Small hands-on lab for comparing RabbitMQ and Kafka as messaging choices for a minimal viable product.

## What you get

- RabbitMQ with the management UI.
- Kafka running locally in KRaft mode.
- Node.js producers and consumers for both systems.
- Tiny benchmark scripts for local producer throughput.
- A short decision guide in [docs/comparison.md](docs/comparison.md).

## Requirements

- Docker Desktop
- Node.js 20 or newer
- npm

## Quick start

```bash
npm install
cp .env.example .env
docker compose up -d
```

RabbitMQ management UI:

```text
http://localhost:15672
username: guest
password: guest
```

## Run RabbitMQ

Open one terminal:

```bash
npm run rabbit:consume
```

Open another terminal:

```bash
MESSAGE_COUNT=5 npm run rabbit:produce
```

## Run Kafka

Open one terminal:

```bash
npm run kafka:consume
```

Open another terminal:

```bash
MESSAGE_COUNT=5 npm run kafka:produce
```

## Run simple benchmarks

```bash
MESSAGE_COUNT=1000 npm run bench:rabbit
MESSAGE_COUNT=1000 npm run bench:kafka
```

These scripts are intentionally small. Treat the output as a local learning signal, not a production benchmark.

## MVP takeaway

Choose RabbitMQ when you need a practical work queue: jobs, commands, retries, routing, and simple service handoffs.

Choose Kafka when you need a durable event stream: replayable history, independent consumer groups, event analytics, and long-term data flow.

## Push to GitHub

Create a new empty GitHub repo, then run:

```bash
git init
git add .
git commit -m "Create RabbitMQ Kafka MVP lab"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/rabbitmq-kafka-mvp-lab.git
git push -u origin main
```

## Clean up

```bash
docker compose down
```
