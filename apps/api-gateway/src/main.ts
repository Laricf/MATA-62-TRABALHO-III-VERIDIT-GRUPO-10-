import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { GatewayModule } from './infra/gateway.module.js';

async function bootstrap() {
  const configuredPort = Number(process.env.API_GATEWAY_SERVICE_PORT ?? 3009);
  const PORT = Number.isInteger(configuredPort) && configuredPort > 0 ? configuredPort : 3009;

  const app = await NestFactory.create(GatewayModule);
  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  await app.listen(PORT);

  Logger.log(`gateway service running on ${PORT}`);
}
await bootstrap();
