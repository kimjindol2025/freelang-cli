'use strict';
const registry = require('../registry');
const { isInstalled } = require('../installer');

module.exports = function cmdInfo(args) {
  const name = args[0];
  if (!name) { console.error('사용법: fl info <패키지>'); process.exit(1); }

  const pkg = registry.get(name);
  if (!pkg) { console.error(`패키지 없음: ${name}`); process.exit(1); }

  const installed = isInstalled(name);
  console.log(`\n\x1b[1m📦 ${name}\x1b[0m  \x1b[90mv${pkg.version}\x1b[0m`);
  console.log(`  ${pkg.description}`);
  console.log(`\n  카테고리:  \x1b[33m${pkg.category}\x1b[0m`);
  console.log(`  저장소:    ${registry.repoUrl(name)}`);
  console.log(`  상태:      ${installed ? '\x1b[32m설치됨\x1b[0m' : '\x1b[90m미설치\x1b[0m'}`);
  if (!installed) console.log(`\n  \x1b[90mfl install ${name}\x1b[0m`);
  console.log('');
};
