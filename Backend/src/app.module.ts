import { DynamicModule, Module } from '@nestjs/common';
import { CatalogModule } from './modules/catalog/index.js';
import { ContentModule } from './modules/content/index.js';
import { CustomersModule } from './modules/customers/index.js';
import { IdentityModule } from './modules/identity/index.js';
import { MediaModule } from './modules/media/index.js';
import { NotificationsModule } from './modules/notifications/index.js';
import { OrdersModule } from './modules/orders/index.js';
import { PaymentsModule } from './modules/payments/index.js';
import { SettingsModule } from './modules/settings/index.js';
import { StockModule } from './modules/stock/index.js';
import { ConfigModule } from './shared/config/index.js';
import type { RawEnvironment } from './shared/config/index.js';
import { DatabaseModule } from './shared/database/index.js';
import { HealthModule } from './shared/health/index.js';

const FEATURE_MODULES = [
  CatalogModule,
  StockModule,
  OrdersModule,
  PaymentsModule,
  NotificationsModule,
  CustomersModule,
  IdentityModule,
  ContentModule,
  MediaModule,
  SettingsModule,
];

@Module({})
export class AppModule {
  static register(environment?: RawEnvironment): DynamicModule {
    return {
      module: AppModule,
      imports: [
        ConfigModule.forRoot(environment),
        DatabaseModule,
        HealthModule,
        ...FEATURE_MODULES,
      ],
    };
  }
}
