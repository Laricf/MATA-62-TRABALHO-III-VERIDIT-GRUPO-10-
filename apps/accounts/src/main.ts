import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  let frontendUrl = process.env.FRONTEND_URL
  if (!frontendUrl) {
    frontendUrl = 'http://localhost:3000'
    console.log(`The enviroment variable FRONTEND_URL is undefined, switched to fallback: ${frontendUrl}`)
  }

  app.enableCors({ origin: frontendUrl });
  console.log(`Enabled CORS from ${frontendUrl}`)

  let accountsServicePort = Number(process.env.ACCOUNTS_SERVICE_PORT)
  if (Number.isNaN(accountsServicePort) || !accountsServicePort) {
    accountsServicePort = 3001
    console.log(`The enviroment variable ACCOUNTS_SERVICE_PORT is NaN or undefined, switched to fallback: ${accountsServicePort}`)
  }
  console.log(`Accounts service is running on ${accountsServicePort}`)

  await app.listen(accountsServicePort);
}
await bootstrap();
