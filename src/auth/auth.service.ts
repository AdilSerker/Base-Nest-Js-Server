import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from '../entities/user.entity';
import { UserAuth } from '../entities/user-auth.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
    @InjectRepository(UserAuth) private readonly authRepo: Repository<UserAuth>,
    private readonly jwtService: JwtService,
  ) {}

  async register(username: string, password: string): Promise<{ accessToken: string }> {
    const existing = await this.authRepo.findOne({ where: { username } });
    if (existing) throw new ConflictException('Пользователь уже существует');

    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const created = await this.dataSource.transaction(async (manager) => {
      const user = manager.create(User, { balance: 0 });
      const savedUser = await manager.save(User, user);

      const userAuth = manager.create(UserAuth, {
        userId: savedUser.id,
        username,
        passwordHash,
      });
      await manager.save(UserAuth, userAuth);

      return savedUser;
    });

    return { accessToken: await this.signToken(created.id, username) };
  }

  async login(username: string, password: string): Promise<{ accessToken: string }> {
    const auth = await this.authRepo.findOne({ where: { username } });
    if (!auth) throw new UnauthorizedException('Неверный логин или пароль');

    const ok = await bcrypt.compare(password, auth.passwordHash);
    if (!ok) throw new UnauthorizedException('Неверный логин или пароль');

    return { accessToken: await this.signToken(auth.userId, auth.username) };
  }

  private async signToken(userId: number, username: string): Promise<string> {
    return this.jwtService.signAsync(
      { username },
      { subject: String(userId) },
    );
  }
}
