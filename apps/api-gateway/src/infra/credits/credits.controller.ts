// apps/api-gateway/src/infra/credits/credits.controller.ts
import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.guard.js';

@Controller('credits')
@UseGuards(AuthGuard)
export class CreditsController {
  constructor(private readonly httpService: HttpService) {}

  @Get('balance')
  async getBalance(@Req() req: AuthenticatedRequest) {
    const userId = req.user.sub; 
    const creditsPort = process.env.CREDITS_SERVICE_PORT ?? '3003';
    const url = `http://localhost:${creditsPort}/credits/balance`;

    // 👇 O <any> resolve o erro 'unknown' do TypeScript
    const response = await firstValueFrom(
      this.httpService.get<any>(url, {
        headers: { 'x-user-id': userId }, 
      }),
    );

    return response.data;
  }
}