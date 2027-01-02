const fs = require('node:fs');
const path = require('node:path');

const browserDirectory = path.resolve(__dirname, '..', 'dist', 'edu-loan', 'browser');
const csrIndex = path.join(browserDirectory, 'index.csr.html');
const index = path.join(browserDirectory, 'index.html');

if (!fs.existsSync(csrIndex)) {
  throw new Error(`Missing browser entry: ${csrIndex}`);
}

fs.copyFileSync(csrIndex, index);

for (const route of ['loan-journey', 'step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7', 'step8', 'step9']) {
  const routeDirectory = path.join(browserDirectory, route);
  fs.mkdirSync(routeDirectory, { recursive: true });
  fs.copyFileSync(index, path.join(routeDirectory, 'index.html'));
}

if (!fs.existsSync(path.join(browserDirectory, 'index.html'))) {
  throw new Error('Static deployment is missing index.html');
}

console.log(`Static deployment prepared at ${browserDirectory}`);
