const MODULES = [
  'catalog',
  'stock',
  'orders',
  'payments',
  'notifications',
  'customers',
  'identity',
  'content',
  'media',
  'settings',
];
const MUST_NOT_IMPORT_ORDERS = ['payments', 'stock'];

const deepImportPattern = (moduleName) => ({
  group: [`**/${moduleName}/**`, `!**/${moduleName}/index.js`],
  message: `Import ${moduleName} only through its index.ts (no deep or data-layer imports).`,
});

const ordersPattern = {
  group: ['**/orders', '**/orders/**'],
  message: 'payments and stock must not import from orders.',
};

function patternsFor(importerModule) {
  const others = MODULES.filter((name) => name !== importerModule);
  const patterns = others.map(deepImportPattern);
  return MUST_NOT_IMPORT_ORDERS.includes(importerModule) ? [ordersPattern, ...patterns] : patterns;
}

const PROVIDER_SDK_PATHS = [
  {
    name: 'nodemailer',
    message: 'Provider SDKs belong to the notifications module; call NotificationsService.send.',
  },
];

function restrictImports(files, patterns, paths = PROVIDER_SDK_PATHS) {
  return { files, rules: { 'no-restricted-imports': ['error', { patterns, paths }] } };
}

export const boundaryConfigs = [
  ...MODULES.map((name) =>
    restrictImports(
      [`src/modules/${name}/**/*.ts`],
      patternsFor(name),
      name === 'notifications' ? [] : PROVIDER_SDK_PATHS,
    ),
  ),
  restrictImports(['src/shared/**/*.ts', 'src/*.ts'], patternsFor(null)),
];
