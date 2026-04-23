# RabbitMQ vs Kafka MVP Comparison

## Short version

RabbitMQ is a message broker for routing work between services. Kafka is an event log for durable streams that many consumers can replay independently.

## MVP decision table

| Question | RabbitMQ | Kafka |
| --- | --- | --- |
| Best fit | Task queues, request fanout, background jobs | Event streaming, audit logs, analytics pipelines |
| Delivery model | Push messages to queues and consumers | Consumers pull from partitioned logs |
| Replay | Limited; messages are usually removed after ack | Native; consumers track offsets and can replay |
| Routing | Strong exchange and routing-key model | Topic plus partition model |
| Ordering | Queue-level ordering is straightforward | Partition-level ordering |
| Operational shape | Easier for small teams to start | More moving parts, stronger stream backbone |
| MVP risk | Great until you need long-term replay | Great until you only needed a simple job queue |

## Lab hypothesis

Use RabbitMQ when the product needs reliable command or job processing now. Use Kafka when the product needs an event history that multiple teams or services can consume over time.

## What this lab measures

This lab intentionally keeps the benchmark small. It measures basic local producer throughput only, not full production performance.

Better follow-up measurements:

- End-to-end latency with active consumers.
- Consumer recovery after downtime.
- Replay behavior after adding a new consumer.
- Back-pressure behavior under slow consumers.
- Disk usage and retention behavior over time.
