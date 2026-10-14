import { Controller, Get, Post } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { IdentityService, SESSION_COOKIE_NAME } from '../../src/modules/identity/index.js';
import { PrismaService } from '../../src/shared/database/index.js';
import { AllowDuringPasswordChange, Public, Roles } from '../../src/shared/http/index.js';
import { createTestApp } from '../support/create-test-app.js';
import { createUser } from '../support/user-factory.js';

@Controller('fixture')
class FixtureController {
  @Get('undeclared')
  undeclared(): { ok: true } {
    return { ok: true };
  }

  @Public()
  @Get('open')
  open(): { ok: true } {
    return { ok: true };
  }

  @Roles('admin')
  @Get('admin-only')
  adminOnly(): { ok: true } {
    return { ok: true };
  }

  @Public()
  @Post('open-write')
  openWrite(): { ok: true } {
    return { ok: true };
  }

  @AllowDuringPasswordChange()
  @Roles('admin', 'staff')
  @Get('allowed-while-restricted')
  allowedWhileRestricted(): { ok: true } {
    return { ok: true };
  }

  @Roles('admin', 'staff')
  @Get('anyone')
  anyone(): { ok: true } {
    return { ok: true };
  }

  @Roles('admin', 'staff')
  @Post('change')
  change(): { ok: true } {
    return { ok: true };
  }
}

@Public()
@Controller('public-class')
class PublicClassController {
  @Get('open')
  open(): { ok: true } {
    return { ok: true };
  }

  @Roles('admin')
  @Get('restricted')
  restricted(): { ok: true } {
    return { ok: true };
  }
}

describe('access guard (real PostgreSQL)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await createTestApp({ controllers: [FixtureController, PublicClassController] });
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  async function signedInCookie(user: { id: string }): Promise<string> {
    const { token } = await app.get(IdentityService).createSession(user.id);
    return `${SESSION_COOKIE_NAME}=${token}`;
  }

  const server = () => app.getHttpServer();

  it('rejects a route with no declaration with a 403 envelope', async () => {
    const admin = await createUser(app, { role: 'admin' });
    const response = await request(server())
      .get('/api/v1/fixture/undeclared')
      .set('Cookie', await signedInCookie(admin))
      .expect(403);
    expect(response.body.code).toBe('route_not_declared');
  });

  it('serves a public route without a session', async () => {
    await request(server()).get('/api/v1/fixture/open').expect(200);
    await request(server()).get('/api/v1/health').expect(200);
  });

  it('rejects a request with no cookie on a role route with 401', async () => {
    const response = await request(server()).get('/api/v1/fixture/admin-only').expect(401);
    expect(response.body.code).toBe('unauthorized');
  });

  it('rejects a staff session on an admin route with 403', async () => {
    const staff = await createUser(app, { role: 'staff' });
    const response = await request(server())
      .get('/api/v1/fixture/admin-only')
      .set('Cookie', await signedInCookie(staff))
      .expect(403);
    expect(response.body.code).toBe('forbidden');
  });

  it('accepts an admin session on an admin route', async () => {
    const admin = await createUser(app, { role: 'admin' });
    await request(server())
      .get('/api/v1/fixture/admin-only')
      .set('Cookie', await signedInCookie(admin))
      .expect(200);
  });

  it('reads the role from the database on every request', async () => {
    const admin = await createUser(app, { role: 'admin' });
    const cookie = await signedInCookie(admin);
    await request(server()).get('/api/v1/fixture/admin-only').set('Cookie', cookie).expect(200);
    await prisma.user.update({ where: { id: admin.id }, data: { role: 'staff' } });
    await request(server()).get('/api/v1/fixture/admin-only').set('Cookie', cookie).expect(403);
  });

  it('rejects a state-changing request without the CSRF header and accepts it with one', async () => {
    const staff = await createUser(app, { role: 'staff' });
    const cookie = await signedInCookie(staff);
    const rejected = await request(server())
      .post('/api/v1/fixture/change')
      .set('Cookie', cookie)
      .expect(403);
    expect(rejected.body.code).toBe('csrf_header_missing');
    await request(server())
      .post('/api/v1/fixture/change')
      .set('Cookie', cookie)
      .set('X-Requested-With', 'fetch')
      .expect(201);
  });

  it('requires the CSRF header on a public state-changing request too', async () => {
    const rejected = await request(server()).post('/api/v1/fixture/open-write').expect(403);
    expect(rejected.body.code).toBe('csrf_header_missing');
    await request(server())
      .post('/api/v1/fixture/open-write')
      .set('X-Requested-With', 'fetch')
      .expect(201);
  });

  it('restricts a mustChangePassword session to the allowed routes', async () => {
    const staff = await createUser(app, { mustChangePassword: true });
    const cookie = await signedInCookie(staff);
    const blocked = await request(server()).get('/api/v1/fixture/anyone').set('Cookie', cookie);
    expect(blocked.status).toBe(403);
    expect(blocked.body.code).toBe('password_change_required');
    await request(server())
      .get('/api/v1/fixture/allowed-while-restricted')
      .set('Cookie', cookie)
      .expect(200);
  });

  it('restores normal access once the flag is cleared', async () => {
    const staff = await createUser(app, { mustChangePassword: true });
    const cookie = await signedInCookie(staff);
    await request(server()).get('/api/v1/fixture/anyone').set('Cookie', cookie).expect(403);
    await prisma.user.update({ where: { id: staff.id }, data: { mustChangePassword: false } });
    await request(server()).get('/api/v1/fixture/anyone').set('Cookie', cookie).expect(200);
  });

  it('rejects a state-changing request with no session as 401, not a CSRF error', async () => {
    await request(server()).post('/api/v1/fixture/change').expect(401);
  });

  it('rejects revoked, expired and deactivated-user sessions with 401', async () => {
    const revokedUser = await createUser(app);
    const revoked = await app.get(IdentityService).createSession(revokedUser.id);
    await app.get(IdentityService).revokeSession(revoked.token);
    const expiredUser = await createUser(app);
    const expired = await app.get(IdentityService).createSession(expiredUser.id);
    await prisma.session.updateMany({
      where: { userId: expiredUser.id },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    const deactivatedUser = await createUser(app);
    const deactivated = await app.get(IdentityService).createSession(deactivatedUser.id);
    await prisma.user.update({ where: { id: deactivatedUser.id }, data: { isActive: false } });

    for (const { token } of [revoked, expired, deactivated]) {
      await request(server())
        .get('/api/v1/fixture/admin-only')
        .set('Cookie', `${SESSION_COOKIE_NAME}=${token}`)
        .expect(401);
    }
  });

  it('does not let a class-level @Public open a handler restricted by @Roles', async () => {
    await request(server()).get('/api/v1/public-class/open').expect(200);
    await request(server()).get('/api/v1/public-class/restricted').expect(401);
  });

  it.each(['/api/v1/auth/register', '/api/v1/auth/signup', '/api/v1/users', '/api/v1/register'])(
    'has no sign-up route at %s',
    async (path) => {
      const response = await request(server()).post(path).set('X-Requested-With', 'fetch');
      expect([403, 404]).toContain(response.status);
    },
  );
});
