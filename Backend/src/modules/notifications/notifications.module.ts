import { Module } from '@nestjs/common';
import { AppConfigService } from '../../shared/config/index.js';
import { ADAPTER_REGISTRY, createAdapterRegistry } from './adapters/adapter-registry.js';
import { FetchHttpClient, HTTP_CLIENT } from './adapters/http-client.js';
import type { HttpClient } from './adapters/http-client.js';
import { StubOutbox } from './adapters/stub-outbox.js';
import { NotificationLogRepository } from './data/notification-log.repository.js';
import { NotificationDeliveryHandler } from './notification-delivery.handler.js';
import { NotificationsService } from './notifications.service.js';
import { QueueService } from './queue/queue.service.js';

@Module({
  providers: [
    NotificationsService,
    QueueService,
    NotificationDeliveryHandler,
    NotificationLogRepository,
    StubOutbox,
    { provide: HTTP_CLIENT, useClass: FetchHttpClient },
    {
      provide: ADAPTER_REGISTRY,
      inject: [AppConfigService, HTTP_CLIENT, StubOutbox],
      useFactory: (config: AppConfigService, http: HttpClient, outbox: StubOutbox) =>
        createAdapterRegistry(config.values, { http, outbox }),
    },
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
