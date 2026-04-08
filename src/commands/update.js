'use strict';
const { update, isInstalled, getModulesDir } = require('../installer');
const fs = require('fs');
const path = require('path');

module.exports = function cmdUpdate(args) {
  if (args[0]) { update(args[0]); return; }
  const dir = getModulesDir();
  if (!fs.existsSync(dir)) { console.log('설치된 패키지 없음'); return; }
  const installed = fs.readdirSync(dir).filter(d => fs.statSync(path.join(dir, d)).isDirectory());
  if (installed.length === 0) { console.log('설치된 패키지 없음'); return; }
  console.log(`\x1b[36m🔄 ${installed.length}개 패키지 업데이트 중...\x1b[0m`);
  installed.forEach(update);
};
