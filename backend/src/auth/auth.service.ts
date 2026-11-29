import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import type { AuthResponse } from '@shared';
import { AuthenticatedUser } from '../common/current-user.decorator';
import { UsersService } from '../users/users.service';
import { LoginDto, RegisterDto } from './auth.dto';
import { PasswordHasher } from './password-hasher';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly hasher: PasswordHasher,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    if (await this.users.findByUsername(dto.username)) {
      throw new ConflictException('USERNAME_TAKEN');
    }
    const user = await this.users.create({
      username: dto.username,
      displayName: dto.displayName.trim(),
      passwordHash: await this.hasher.hash(dto.password),
    });
    return this.buildResponse(user);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.users.findByUsername(dto.username);
    const valid = user && (await this.hasher.matches(dto.password, user.passwordHash));
    if (!user || !valid) throw new UnauthorizedException('INVALID_CREDENTIALS');
    return this.buildResponse(user);
  }

  private async buildResponse(user: User): Promise<AuthResponse> {
    const claims: AuthenticatedUser = { userId: user.id, username: user.username };
    return { token: await this.jwt.signAsync(claims), user: this.users.toProfile(user) };
  }
}
