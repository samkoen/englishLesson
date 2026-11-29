import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from '@prisma/client';
import type { UserProfile } from '@shared';
import { NewUser, UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly users: UsersRepository) {}

  findByUsername(username: string): Promise<User | null> {
    return this.users.findByUsername(this.normalizeUsername(username));
  }

  create(data: NewUser): Promise<User> {
    return this.users.create({ ...data, username: this.normalizeUsername(data.username) });
  }

  async getProfile(userId: string): Promise<UserProfile> {
    const user = await this.users.findById(userId);
    if (!user) throw new NotFoundException('USER_NOT_FOUND');
    return this.toProfile(user);
  }

  toProfile(user: User): UserProfile {
    return { id: user.id, username: user.username, displayName: user.displayName };
  }

  /** Usernames are case-insensitive so a child does not get locked out by a capital letter. */
  normalizeUsername(username: string): string {
    return username.trim().toLowerCase();
  }
}
