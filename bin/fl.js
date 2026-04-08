#!/usr/bin/env node
'use strict';

const args = process.argv.slice(2);
const cmd = args[0];
const rest = args.slice(1);

const HELP = `
\x1b[1mfl\x1b[0m — FreeLang 패키지 매니저

\x1b[1m사용법:\x1b[0m
  fl <명령어> [옵션]

\x1b[1m명령어:\x1b[0m
  \x1b[36minstall\x1b[0m <패키지...>   패키지 설치 (없으면 fl.config.json 기준 전체 설치)
  \x1b[36mremove\x1b[0m  <패키지...>   패키지 제거
  \x1b[36mupdate\x1b[0m  [패키지]      패키지 업데이트 (없으면 전체)
  \x1b[36mlist\x1b[0m    [--all]       설치된 패키지 목록 (--all: 전체 목록)
  \x1b[36msearch\x1b[0m  <키워드>      패키지 검색
  \x1b[36minfo\x1b[0m    <패키지>      패키지 상세 정보
  \x1b[36minit\x1b[0m                  fl.config.json 초기화

\x1b[1m예시:\x1b[0m
  fl install ui orm
  fl search http
  fl list --all
  fl info ui

\x1b[1m설치 위치:\x1b[0m  ./fl_modules/<패키지>/
\x1b[1m레지스트리:\x1b[0m ${Object.keys(require('../registry.json').packages).length}개 패키지 등록됨
`;

if (!cmd || cmd === '--help' || cmd === '-h' || cmd === 'help') {
  console.log(HELP);
  process.exit(0);
}

const commands = {
  install:   require('../src/commands/install'),
  i:         require('../src/commands/install'),
  remove:    require('../src/commands/remove'),
  rm:        require('../src/commands/remove'),
  uninstall: require('../src/commands/remove'),
  update:    require('../src/commands/update'),
  up:        require('../src/commands/update'),
  list:      require('../src/commands/list'),
  ls:        require('../src/commands/list'),
  search:    require('../src/commands/search'),
  s:         require('../src/commands/search'),
  info:      require('../src/commands/info'),
  init:      require('../src/commands/init'),
};

const fn = commands[cmd];
if (!fn) {
  console.error(`\x1b[31m알 수 없는 명령어: ${cmd}\x1b[0m`);
  console.log('  fl --help  로 사용법 확인');
  process.exit(1);
}

fn(rest);
