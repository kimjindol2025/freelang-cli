'use strict';
const fs = require('fs');
const path = require('path');

module.exports = function cmdInit(args) {
  const cfgPath = path.join(process.cwd(), 'fl.config.json');
  if (fs.existsSync(cfgPath)) {
    console.log('\x1b[33mfl.config.json 이미 존재합니다\x1b[0m');
    return;
  }
  const name = path.basename(process.cwd());
  const cfg = { name, version: '1.0.0', description: '', dependencies: {} };
  fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
  console.log('\x1b[32m✅ fl.config.json 생성 완료\x1b[0m');
  console.log('  fl install <패키지>  로 패키지를 설치하세요');
};
