'use strict';
const registry = require('../registry');

module.exports = function cmdSearch(args) {
  const keyword = args[0];
  if (!keyword) { console.error('사용법: fl search <키워드>'); process.exit(1); }

  const results = registry.search(keyword);
  if (results.length === 0) {
    console.log(`\x1b[33m"${keyword}" 검색 결과 없음\x1b[0m`);
    console.log('  fl list --all  로 전체 목록 확인');
    return;
  }

  console.log(`\n\x1b[1m🔍 "${keyword}" 검색 결과 (${results.length}개)\x1b[0m\n`);
  results.forEach(pkg => {
    console.log(`  \x1b[36m${pkg.name.padEnd(16)}\x1b[0m \x1b[90m[${pkg.category}]\x1b[0m`);
    console.log(`  ${' '.repeat(16)} ${pkg.description}`);
    console.log('');
  });
};
