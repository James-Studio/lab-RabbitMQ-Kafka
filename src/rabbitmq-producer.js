import amqp from 'amqplib';
import { createMessage, messageCount, rabbitConfig } from './config.js';

const count = messageCount();
const connection = await amqp.connect(rabbitConfig.url);
const channel = await connection.createChannel();

await channel.assertQueue(rabbitConfig.queue, { durable: true });

for (let index = 1; index <= count; index += 1) {
  const body = Buffer.from(JSON.stringify(createMessage(index)));
  channel.sendToQueue(rabbitConfig.queue, body, { persistent: true });
}

console.log(`Published ${count} RabbitMQ messages to queue "${rabbitConfig.queue}".`);

await channel.close();
await connection.close();
