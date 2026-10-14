import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import {
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AppConfigService } from '../../../shared/config/index.js';
import { ErrorEnvelopeDto } from '../../../shared/errors/index.js';
import { AllowDuringPasswordChange, Public, Roles } from '../../../shared/http/index.js';
import type { AuthenticatedRequest, SessionPrincipal } from '../../../shared/http/index.js';
import { AccountService } from '../account.service.js';
import { LoginService } from '../login.service.js';
import { notSignedIn } from '../domain/access-errors.js';
import type { PendingLogin, SessionUser } from '../domain/auth-results.js';
import {
  ChangePasswordDto,
  LoginDto,
  PendingLoginDto,
  ResendCodeDto,
  ResendCodeResultDto,
  SessionUserDto,
  VerifyCodeDto,
} from './auth.dto.js';
import { RateLimitedPerIp } from './rate-limit.guard.js';
import { clearSessionCookie, setSessionCookie } from './session-cookie.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly login: LoginService,
    private readonly account: AccountService,
    private readonly config: AppConfigService,
  ) {}

  @Public()
  @RateLimitedPerIp('login')
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ operationId: 'login', summary: 'Check the password and send a one-time code' })
  @ApiOkResponse({ type: PendingLoginDto })
  @ApiUnauthorizedResponse({ type: ErrorEnvelopeDto })
  signIn(@Body() body: LoginDto): Promise<PendingLogin> {
    return this.login.login(body.identifier, body.password);
  }

  @Public()
  @RateLimitedPerIp('verify')
  @Post('verify')
  @HttpCode(200)
  @ApiOperation({ operationId: 'verifyLoginCode', summary: 'Check the code and start a session' })
  @ApiOkResponse({ type: SessionUserDto })
  @ApiUnauthorizedResponse({ type: ErrorEnvelopeDto })
  async verifyCode(
    @Body() body: VerifyCodeDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SessionUser> {
    const { session, user } = await this.login.verifyCode(body);
    setSessionCookie(response, session, this.config.values.auth.cookie);
    return user;
  }

  @Public()
  @RateLimitedPerIp('resend-code')
  @Post('resend-code')
  @HttpCode(200)
  @ApiOperation({ operationId: 'resendLoginCode', summary: 'Send a fresh one-time code' })
  @ApiOkResponse({ type: ResendCodeResultDto })
  @ApiUnauthorizedResponse({ type: ErrorEnvelopeDto })
  resendCode(@Body() body: ResendCodeDto): Promise<ResendCodeResultDto> {
    return this.login.resendCode(body.pendingToken);
  }

  @AllowDuringPasswordChange()
  @Roles('admin', 'staff')
  @Post('logout')
  @HttpCode(204)
  @ApiOperation({ operationId: 'logout', summary: 'End the current session' })
  @ApiNoContentResponse()
  async logout(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.account.signOut(requirePrincipal(request));
    clearSessionCookie(response, this.config.values.auth.cookie);
  }

  @AllowDuringPasswordChange()
  @Roles('admin', 'staff')
  @Get('me')
  @ApiOperation({ operationId: 'getCurrentUser', summary: 'Who is signed in' })
  @ApiOkResponse({ type: SessionUserDto })
  me(@Req() request: AuthenticatedRequest): Promise<SessionUser> {
    return this.account.getSessionUser(requirePrincipal(request).userId);
  }

  @Roles('admin', 'staff')
  @Post('keepalive')
  @HttpCode(204)
  @ApiOperation({ operationId: 'keepAlive', summary: 'Stay signed in (contract stub)' })
  @ApiNoContentResponse()
  keepAlive(): void {}

  @AllowDuringPasswordChange()
  @Roles('admin', 'staff')
  @Post('change-password')
  @HttpCode(204)
  @ApiOperation({ operationId: 'changePassword', summary: 'Choose a new password' })
  @ApiNoContentResponse()
  async changePassword(
    @Req() request: AuthenticatedRequest,
    @Body() body: ChangePasswordDto,
  ): Promise<void> {
    await this.account.changePassword(requirePrincipal(request).userId, body.newPassword);
  }
}

function requirePrincipal(
  request: Pick<Request, 'headers'> & AuthenticatedRequest,
): SessionPrincipal {
  if (!request.principal) {
    throw notSignedIn();
  }
  return request.principal;
}
