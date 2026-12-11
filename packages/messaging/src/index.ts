
export {
  connectRabbitMQ,
  closeRabbitMQ,
} from './config/rabbitmq.connection.js';

export {
  publishEvent,
  EVENT_EXCHANGE,
} from './publisher/event.publisher.js';

export {
  consumeEvents,
} from './consumer/event.consumer.js';

export type {
  EventEnvelope,
  IncidentReportedEvent,
  IncidentStatusUpdatedEvent,
  AssignmentCreatedEvent,
  ResolutionReportSubmittedEvent,
} from './contracts/event.types.js';

export type {
  EventHandler,
  ConsumerOptions,
} from './consumer/event.consumer.js';
