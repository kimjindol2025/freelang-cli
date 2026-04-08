'use strict';
const { getModulesDir } = require('../installer');
const registry = require('../registry');
const path = require('path');
const fs = require('fs');

module.exports = function cmdList(args) {
  const dir = getModulesDir();
  const all = args.includes('--all') || args.includes('-a');

  if (all) {
    const pkgs = registry.getAll();
    console.log('\n\x1b[1m전체 패키지 (' + Object.keys(pkgs).length + '개)\x1b[0m\n');
    const cats = {};
    Object.entries(pkgs).forEach(([name, pkg]) => {
      if (!cats[pkg.category]) cats[pkg.category] = [];
      const installed = fs.existsSync(path.join(dir, name));
      cats[pkg.category].push({ name, ...pkg, installed });
    });
    Object.entries(cats).sort().forEach(([cat, list]) => {
      console.log(`\x1b[33m[${cat}]\x1b[0m`);
      list.forEach(p => {
        const mark = p.installed ? '\x1b[32m✓\x1b[0m' : ' ';
        console.log(`  ${mark} \x1b[36m${p.name.padEnd(16)}\x1b[0m ${p.description}`);
      });
    });
    console.log('\n✓ = 설치됨');
    return;
  }

  if (!fs.existsSync(dir)) { console.log('설치된 패키지 없음\n  fl install <패키지>'); return; }
  const installed = fs.readdirSync(dir).filter(d => fs.statSync(path.join(dir, d)).isDirectory());
  if (installed.length === 0) { console.log('설치된 패키지 없음'); return; }

  console.log('\n\x1b[1m설치된 패키지 (' + installed.length + '개)\x1b[0m');
  console.log('─'.repeat(50));
  installed.forEach(name => {
    const pkg = registry.get(name);
    const ver = pkg ? pkg.version : '?';
    const desc = pkg ? pkg.description : '';
    console.log(`  \x1b[36m${name.padEnd(16)}\x1b[0m \x1b[90m${ver.padEnd(8)}\x1b[0m ${desc}`);
  });
  console.log('');
};
