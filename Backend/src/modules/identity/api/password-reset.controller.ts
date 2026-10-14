import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ErrorEnvelopeDto } from '../../../shared/errors/index.js';
import { Public } from '../../../shared/http/index.js';
import { ForgotPasswordService } from '../forgot-password.service.js';
import { PasswordResetService } from '../password-reset.service.js';
import { ForgotPasswordDto, ForgotPasswordResultDto, ResetPasswordDto } from './auth.dto.js';
import { RateLimitedPerIp } from './rate-limit.guard.js';

const FORGOT_PASSWORD_MESSAGE = 'If that account exists, we sent a code on WhatsApp.';

@ApiTags('auth')
@Controller('auth')
export class PasswordResetController {
  constructor(
    private readonly forgot: ForgotPasswordService,
    private readonly reset: PasswordResetService,
  ) {}

  @Public()
  @RateLimitedPerIp('forgot')
  @Post('forgot')
  @HttpCode(202)
  @ApiOperation({ operationId: 'forgotPassword', summary: 'Send a password reset code' })
  @ApiAcceptedResponse({ type: ForgotPasswordResultDto })
  async forgotPassword(@Body() body: ForgotPasswordDto): Promise<ForgotPasswordResultDto> {
    await this.forgot.requestReset(body.identifier);
    return { message: FORGOT_PASSWORD_MESSAGE };
  }

  @Public()
  @RateLimitedPerIp('reset')
  @Post('reset')
  @HttpCode(204)
  @ApiOperation({ operationId: 'resetPassword', summary: 'Choose a new password with a code' })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse({ type: ErrorEnvelopeDto })
  @ApiBadRequestResponse({ type: ErrorEnvelopeDto })
  async resetPassword(@Body() body: ResetPasswordDto): Promise<void> {
    await this.reset.resetPassword(body);
  }
}
