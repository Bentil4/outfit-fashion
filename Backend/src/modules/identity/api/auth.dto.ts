import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { USER_ROLES } from '../../../shared/http/index.js';
import type { AppRole } from '../../../shared/http/index.js';
import { PASSWORD_MAX_LENGTH } from '../domain/password-rules.js';

const MAX_IDENTIFIER_LENGTH = 254;
const MAX_TOKEN_LENGTH = 128;
const MAX_CODE_INPUT_LENGTH = 16;

export class LoginDto {
  @ApiProperty({ description: 'Email address or Ghana phone number' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_IDENTIFIER_LENGTH)
  identifier!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(PASSWORD_MAX_LENGTH)
  password!: string;
}

export class PendingLoginDto {
  @ApiProperty({ description: 'Short-lived token for the code step; never a session' })
  pendingToken!: string;

  @ApiProperty({ example: '024 *** 4567' })
  maskedPhone!: string;
}

export class VerifyCodeDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_TOKEN_LENGTH)
  pendingToken!: string;

  @ApiProperty({ example: '482913' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_CODE_INPUT_LENGTH)
  code!: string;
}

export class ResendCodeDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_TOKEN_LENGTH)
  pendingToken!: string;
}

export class ResendCodeResultDto {
  @ApiProperty({ example: '024 *** 4567' })
  maskedPhone!: string;
}

export class SessionUserDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty({ enum: USER_ROLES })
  role!: AppRole;
}

export class ChangePasswordDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(PASSWORD_MAX_LENGTH * 2)
  newPassword!: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ description: 'Email address or Ghana phone number' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_IDENTIFIER_LENGTH)
  identifier!: string;
}

export class ForgotPasswordResultDto {
  @ApiProperty({ example: 'If that account exists, we sent a code on WhatsApp.' })
  message!: string;
}

export class ResetPasswordDto {
  @ApiProperty({ description: 'Email address or Ghana phone number' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_IDENTIFIER_LENGTH)
  identifier!: string;

  @ApiProperty({ example: '482913' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(MAX_CODE_INPUT_LENGTH)
  code!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @MaxLength(PASSWORD_MAX_LENGTH * 2)
  newPassword!: string;
}
