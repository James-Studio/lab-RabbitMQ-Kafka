import { Kafka } from 'kafkajs';
import { kafkaConfig } from './config.js';
import { ensureKafkaTopic } from './kafka-topic.js';

const kafka = new Kafka({ clientId: 'lab-consumer', brokers: kafkaConfig.brokers });
const consumer = kafka.consumer({ groupId: kafkaConfig.groupId });

await ensureKafkaTopic(kafka, kafkaConfig.topic);
await consumer.connect();
await consumer.subscribe({ topic: kafkaConfig.topic, fromBeginning: true });

console.log(`Waiting for Kafka messages on "${kafkaConfig.topic}". Press Ctrl+C to stop.`);

await consumer.run({
  eachMessage: async ({ message }) => {
    const event = JSON.parse(message.value.toString());
    console.log(`Kafka consumed ${event.id}: ${event.eventType}`);
  },
});

process.once('SIGINT', async () => {
  await consumer.disconnect();
  process.exit(0);
});
