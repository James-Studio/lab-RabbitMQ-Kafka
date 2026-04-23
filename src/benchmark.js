import amqp from 'amqplib';
import { Kafka, Partitioners } from 'kafkajs';
import { createMessage, kafkaConfig, messageCount, rabbitConfig } from './config.js';
import { ensureKafkaTopic } from './kafka-topic.js';

const target = process.argv[2];
const count = messageCount(1000);

if (!['rabbit', 'kafka'].includes(target)) {
  console.error('Usage: node src/benchmark.js <rabbit|kafka>');
  process.exit(1);
}

function msSince(startedAt) {
  return Number(process.hrtime.bigint() - startedAt) / 1_000_000;
}

async function benchmarkRabbit() {
  const connection = await amqp.connect(rabbitConfig.url);
  const channel = await connection.createChannel();
  await channel.assertQueue(rabbitConfig.queue, { durable: true });

  const startedAt = process.hrtime.bigint();
  for (let index = 1; index <= count; index += 1) {
    channel.sendToQueue(
      rabbitConfig.queue,
      Buffer.from(JSON.stringify(createMessage(index))),
      { persistent: true },
    );
  }

  const elapsedMs = msSince(startedAt);
  await channel.close();
  await connection.close();
  return elapsedMs;
}

async function benchmarkKafka() {
  const kafka = new Kafka({ clientId: 'lab-benchmark', brokers: kafkaConfig.brokers });
  const producer = kafka.producer({ createPartitioner: Partitioners.LegacyPartitioner });
  await ensureKafkaTopic(kafka, kafkaConfig.topic);
  await producer.connect();

  const messages = Array.from({ length: count }, (_, index) => {
    const message = createMessage(index + 1);
    return { key: message.id, value: JSON.stringify(message) };
  });

  const startedAt = process.hrtime.bigint();
  await producer.send({ topic: kafkaConfig.topic, messages });

  const elapsedMs = msSince(startedAt);
  await producer.disconnect();
  return elapsedMs;
}

const elapsedMs = target === 'rabbit' ? await benchmarkRabbit() : await benchmarkKafka();
const messagesPerSecond = Math.round((count / elapsedMs) * 1000);

console.log(`${target}: ${count} messages in ${elapsedMs.toFixed(1)}ms (${messagesPerSecond} msg/s)`);
