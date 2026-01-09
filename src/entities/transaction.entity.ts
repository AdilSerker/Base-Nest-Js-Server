import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { TransactionAction } from '../types';

@Entity('transaction_history')
export class TransactionHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  user_id: number;

  @Column({
    type: 'enum',
    enum: TransactionAction,
  })
  action: TransactionAction;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @CreateDateColumn({ type: 'timestamp' })
  ts: Date;

  @ManyToOne(() => User, (user) => user.history)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
