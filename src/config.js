export const rabbitConfig = {
  url: process.env.RABBITMQ_URL ?? 'amqp://localhost:5672',
  queue: process.env.RABBITMQ_QUEUE ?? 'lab.events',
};

export const kafkaConfig = {
  brokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(','),
  topic: process.env.KAFKA_TOPIC ?? 'lab.events',
  groupId: process.env.KAFKA_GROUP_ID ?? 'lab-consumers',
};

export function messageCount(defaultValue = 10) {
  const raw = Number.parseInt(process.env.MESSAGE_COUNT ?? `${defaultValue}`, 10);
  return Number.isFinite(raw) && raw > 0 ? raw : defaultValue;
}

export function createMessage(index) {
  return {
    id: `msg-${index}`,
    createdAt: new Date().toISOString(),
    eventType: 'lab.message.created',
    payload: {
      source: 'rabbitmq-kafka-mvp-lab',
      value: index,
    },
  };
}
