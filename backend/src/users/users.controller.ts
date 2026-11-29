import { Controller, Get } from '@nestjs/common';
import type { UserProfile } from '@shared';
import { AuthenticatedUser, CurrentUser } from '../common/current-user.decorator';
import { UsersService } from './users.service';

@Controller('me')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  me(@CurrentUser() user: AuthenticatedUser): Promise<UserProfile> {
    return this.users.getProfile(user.userId);
  }
}
