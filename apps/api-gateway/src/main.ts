import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { configureApp } from './app.config.js';
import { GatewayModule } from './infra/gateway.module.js';
import rateLimit from 'express-rate-limit';

async function bootstrap() {
  const configuredPort = Number(process.env.API_GATEWAY_SERVICE_PORT ?? 3009);
  const PORT = Number.isInteger(configuredPort) && configuredPort > 0 ? configuredPort : 3009;
  
  const app = await NestFactory.create(GatewayModule);
  app.enableCors({ origin: 'http://localhost:3000' });

  // 👇 Cria o limitador
  const authLimiter = rateLimit({
    windowMs: 60 * 1000, 
    max: 10, 
    message: { statusCode: 429, message: 'Muitas tentativas. Aguarde 1 minuto.' }
  });

  // 👇 Aplica o limite APENAS nas rotas de login e cadastro
  app.use('/auth/login', authLimiter);
  app.use('/accounts', authLimiter); // rota de cadastro

  configureApp(app);
  await app.listen(PORT);
  
  Logger.log(`gateway service running on ${PORT}`);
}
await bootstrap();