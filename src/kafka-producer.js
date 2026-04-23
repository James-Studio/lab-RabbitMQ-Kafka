import { Kafka, Partitioners } from 'kafkajs';
import { createMessage, kafkaConfig, messageCount } from './config.js';
import { ensureKafkaTopic } from './kafka-topic.js';

const kafka = new Kafka({ clientId: 'lab-producer', brokers: kafkaConfig.brokers });
const producer = kafka.producer({ createPartitioner: Partitioners.LegacyPartitioner });
const count = messageCount();

await ensureKafkaTopic(kafka, kafkaConfig.topic);
await producer.connect();

await producer.send({
  topic: kafkaConfig.topic,
  messages: Array.from({ length: count }, (_, index) => {
    const message = createMessage(index + 1);
    return {
      key: message.id,
      value: JSON.stringify(message),
    };
  }),
});

console.log(`Published ${count} Kafka messages to topic "${kafkaConfig.topic}".`);

await producer.disconnect();
