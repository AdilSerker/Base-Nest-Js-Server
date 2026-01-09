import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager } from 'typeorm';
import { User } from '../entities/user.entity';
import { TransactionHistory } from '../entities/transaction.entity';

import { TransactionAction } from '../types';

@Injectable()
export class BalanceService {
  constructor(
    private dataSource: DataSource,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async deductBalance(userId: number, amount: number): Promise<User> {
    if (amount <= 0) throw new BadRequestException('Amount must be positive');

    return await this.dataSource.transaction(async (manager: EntityManager) => {
      const user = await manager.findOne(User, {
        where: { id: userId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!user) throw new NotFoundException('User not found');

      if (user.balance < amount) {
        throw new BadRequestException('Insufficient balance');
      }

      user.balance = user.balance - amount;
      await manager.save(User, user);

      const historyEntry = manager.create(TransactionHistory, {
        user_id: userId,
        action: TransactionAction.DEDUCT,
        amount,
      });
      await manager.save(historyEntry);

      return user;
    });
  }

  async getHistory(userId: number): Promise<TransactionHistory[]> {
    return this.dataSource.manager.find(TransactionHistory, {
      where: { user_id: userId },
      order: { ts: 'DESC' },
    });
  }
}
