import { ESLint } from 'eslint';

const eslint = new ESLint({ cwd: process.cwd() });

async function lintImport(filePath: string, importPath: string): Promise<string[]> {
  const [result] = await eslint.lintText(`import { thing } from '${importPath}';\nvoid thing;\n`, {
    filePath,
  });
  return result.messages.map((message) => message.ruleId ?? '');
}

describe('module boundary lint rules (deliberate violation fixtures)', () => {
  it('rejects payments importing from orders', async () => {
    const rules = await lintImport(
      'src/modules/payments/payments.service.ts',
      '../orders/index.js',
    );
    expect(rules).toContain('no-restricted-imports');
  });

  it('rejects stock importing from orders', async () => {
    const rules = await lintImport('src/modules/stock/stock.service.ts', '../orders/index.js');
    expect(rules).toContain('no-restricted-imports');
  });

  it('rejects any module importing another module data layer', async () => {
    const rules = await lintImport(
      'src/modules/orders/orders.service.ts',
      '../catalog/data/repo.js',
    );
    expect(rules).toContain('no-restricted-imports');
  });

  it('rejects importing a module internal file instead of its index', async () => {
    const rules = await lintImport(
      'src/modules/orders/orders.service.ts',
      '../catalog/catalog.service.js',
    );
    expect(rules).toContain('no-restricted-imports');
  });

  it('allows importing another module through its index', async () => {
    expect(await lintImport('src/modules/orders/orders.service.ts', '../catalog/index.js')).toEqual(
      [],
    );
  });

  it('allows a module to import its own internals', async () => {
    expect(await lintImport('src/modules/orders/orders.module.ts', './orders.service.js')).toEqual(
      [],
    );
  });

  it('rejects a provider SDK import outside the notifications module', async () => {
    const rules = await lintImport('src/modules/orders/orders.service.ts', 'nodemailer');
    expect(rules).toContain('no-restricted-imports');
    expect(await lintImport('src/shared/health/health.service.ts', 'nodemailer')).toContain(
      'no-restricted-imports',
    );
  });

  it('allows the notifications module to import a provider SDK', async () => {
    expect(
      await lintImport('src/modules/notifications/adapters/email.adapter.ts', 'nodemailer'),
    ).toEqual([]);
  });

  it('rejects reading process.env outside shared/config', async () => {
    const [result] = await eslint.lintText('export const port = process.env.PORT;\n', {
      filePath: 'src/modules/orders/orders.service.ts',
    });
    expect(result.messages.map((m) => m.ruleId)).toContain('no-restricted-syntax');
  });
});
