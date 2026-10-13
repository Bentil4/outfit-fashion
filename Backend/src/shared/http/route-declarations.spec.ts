import { Controller, Get, Post } from '@nestjs/common';
import { METHOD_METADATA } from '@nestjs/common/constants.js';
import { ModulesContainer } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../app.module.js';
import { buildTestEnvironment } from '../../../test/support/test-environment.js';
import { ALLOWED_ROLES_KEY, IS_PUBLIC_KEY, Public, Roles } from './access-decorators.js';

type Controller_ = new (...args: never[]) => object;

function isDeclared(handler: object, controller: Controller_): boolean {
  return [handler, controller].some(
    (target) =>
      Reflect.getMetadata(IS_PUBLIC_KEY, target) === true ||
      Reflect.getMetadata(ALLOWED_ROLES_KEY, target) !== undefined,
  );
}

function findUndeclaredRoutes(controllers: Controller_[]): string[] {
  return controllers.flatMap((controller) =>
    Object.getOwnPropertyNames(controller.prototype)
      .filter((name) => Reflect.hasMetadata(METHOD_METADATA, controller.prototype[name]))
      .filter((name) => !isDeclared(controller.prototype[name], controller))
      .map((name) => `${controller.name}.${name}`),
  );
}

describe('route declarations', () => {
  it('flags a controller route that has neither @Roles nor @Public', () => {
    @Controller('fixture')
    class UndeclaredController {
      @Get()
      list(): void {}

      @Public()
      @Get('open')
      open(): void {}

      @Roles('admin')
      @Post()
      create(): void {}
    }

    expect(findUndeclaredRoutes([UndeclaredController])).toEqual(['UndeclaredController.list']);
  });

  it('accepts a class-level declaration for every handler', () => {
    @Roles('admin', 'staff')
    @Controller('fixture')
    class DeclaredController {
      @Get()
      list(): void {}
    }

    expect(findUndeclaredRoutes([DeclaredController])).toEqual([]);
  });

  it('finds no undeclared route in the application', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule.register(buildTestEnvironment('postgresql://u:p@localhost:1/unused'))],
    }).compile();
    const controllers = [...moduleRef.get(ModulesContainer).values()].flatMap((appModule) =>
      [...appModule.controllers.values()].map((wrapper) => wrapper.metatype as Controller_),
    );
    expect(controllers.length).toBeGreaterThan(0);
    expect(findUndeclaredRoutes(controllers)).toEqual([]);
    await moduleRef.close();
  });
});
