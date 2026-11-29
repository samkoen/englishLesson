import { IsString, Length, Matches } from 'class-validator';

export class LoginDto {
  @IsString()
  @Length(1, 40)
  username: string;

  @IsString()
  @Length(1, 100)
  password: string;
}

export class RegisterDto {
  /** Letters (any alphabet), digits and underscore. */
  @IsString()
  @Matches(/^[\p{L}\p{N}_]{3,20}$/u, { message: 'INVALID_USERNAME' })
  username: string;

  @IsString()
  @Length(6, 100, { message: 'PASSWORD_TOO_SHORT' })
  password: string;

  @IsString()
  @Length(1, 30, { message: 'INVALID_DISPLAY_NAME' })
  displayName: string;
}
