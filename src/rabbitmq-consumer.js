import amqp from 'amqplib';
import { rabbitConfig } from './config.js';

const connection = await amqp.connect(rabbitConfig.url);
const channel = await connection.createChannel();

await channel.assertQueue(rabbitConfig.queue, { durable: true });
channel.prefetch(10);

console.log(`Waiting for RabbitMQ messages on "${rabbitConfig.queue}". Press Ctrl+C to stop.`);

await channel.consume(rabbitConfig.queue, (message) => {
  if (!message) return;

  const event = JSON.parse(message.content.toString());
  console.log(`RabbitMQ consumed ${event.id}: ${event.eventType}`);
  channel.ack(message);
});

process.once('SIGINT', async () => {
  await channel.close();
  await connection.close();
  process.exit(0);
});
