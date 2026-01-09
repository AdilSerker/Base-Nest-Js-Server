import { DataSource } from 'typeorm';
import { User } from './src/entities/user.entity';
import { UserAuth } from './src/entities/user-auth.entity';
import { TransactionHistory } from './src/entities/transaction.entity';
import { InitialMigration1740000000000 } from './src/migrations/1740000000000-InitialMigration';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_DATABASE || 'balance_db',
  entities: [User, UserAuth, TransactionHistory],
  migrations: [InitialMigration1740000000000],
  synchronize: false, // Рекомендуется false при использовании миграций
  logging: true,
});
