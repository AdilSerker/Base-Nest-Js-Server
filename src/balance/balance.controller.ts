import { Controller, Post, Get, Body, UseGuards, Request, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BalanceService } from './balance.service';
import { IsNumber, Min } from 'class-validator';

class DeductDto {
  @IsNumber({}, { message: 'Сумма должна быть числом' })
  @Min(0.01, { message: 'Минимальное списание: 0.01' })
  amount: number;
}

@Controller('balance')
@UseGuards(JwtAuthGuard)
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @Post('deduct')
  async deduct(@Request() req, @Body() body: DeductDto) {
    const userId = req.user?.userId;
    if (!userId) throw new UnauthorizedException('Не удалось определить пользователя');

    return this.balanceService.deductBalance(Number(userId), body.amount);
  }

  @Get('history')
  async getHistory(@Request() req) {
    const userId = req.user?.userId;
    if (!userId) throw new UnauthorizedException('Не удалось определить пользователя');

    return this.balanceService.getHistory(Number(userId));
  }
}
