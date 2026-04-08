'use strict';
const { execSync, spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const registry = require('./registry');

function getModulesDir() {
  return path.join(process.cwd(), 'fl_modules');
}

function getConfigPath() {
  return path.join(process.cwd(), 'fl.config.json');
}

function readConfig() {
  const p = getConfigPath();
  if (!fs.existsSync(p)) return { name: path.basename(process.cwd()), version: '1.0.0', dependencies: {} };
  return JSON.parse(fs.readFileSync(p, 'utf-8'));
}

function writeConfig(cfg) {
  fs.writeFileSync(getConfigPath(), JSON.stringify(cfg, null, 2) + '\n');
}

function isInstalled(name) {
  return fs.existsSync(path.join(getModulesDir(), name));
}

function install(name) {
  const pkg = registry.get(name);
  if (!pkg) {
    console.error(`\x1b[31m✕ 패키지 없음: "${name}"\x1b[0m`);
    console.log(`  fl search ${name}  으로 유사 패키지를 검색하세요`);
    process.exit(1);
  }

  const dir = getModulesDir();
  fs.mkdirSync(dir, { recursive: true });
  const dest = path.join(dir, name);

  if (fs.existsSync(dest)) {
    console.log(`\x1b[33m⚠ ${name}@${pkg.version} 이미 설치됨\x1b[0m`);
    return false;
  }

  const url = registry.repoUrl(name);
  console.log(`\x1b[36m📦 ${name} 설치 중...\x1b[0m`);
  console.log(`   ${url}`);

  const result = spawnSync('git', ['clone', url, dest, '--branch', 'main', '--depth=1'], { stdio: 'inherit' });
  if (result.status !== 0) {
    console.error(`\x1b[31m✕ 설치 실패: ${name}\x1b[0m`);
    process.exit(1);
  }

  const cfg = readConfig();
  cfg.dependencies[name] = pkg.version;
  writeConfig(cfg);

  console.log(`\x1b[32m✅ ${name}@${pkg.version} 설치 완료\x1b[0m`);
  return true;
}

function remove(name) {
  const dest = path.join(getModulesDir(), name);
  if (!fs.existsSync(dest)) {
    console.error(`\x1b[31m✕ ${name} 설치되지 않음\x1b[0m`);
    return;
  }
  fs.rmSync(dest, { recursive: true, force: true });
  const cfg = readConfig();
  delete cfg.dependencies[name];
  writeConfig(cfg);
  console.log(`\x1b[32m✅ ${name} 제거 완료\x1b[0m`);
}

function update(name) {
  const dest = path.join(getModulesDir(), name);
  if (!fs.existsSync(dest)) { install(name); return; }
  console.log(`\x1b[36m🔄 ${name} 업데이트 중...\x1b[0m`);
  spawnSync('git', ['-C', dest, 'pull', '--rebase'], { stdio: 'inherit' });
  console.log(`\x1b[32m✅ ${name} 업데이트 완료\x1b[0m`);
}

function installAll() {
  const cfg = readConfig();
  const deps = Object.keys(cfg.dependencies || {});
  if (deps.length === 0) { console.log('의존성 없음'); return; }
  console.log(`\x1b[36m📦 ${deps.length}개 패키지 설치 중...\x1b[0m`);
  deps.forEach(install);
}

module.exports = { install, remove, update, installAll, isInstalled, getModulesDir };
