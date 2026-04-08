'use strict';
const { remove } = require('../installer');
module.exports = function cmdRemove(args) {
  if (!args[0]) { console.error('사용법: fl remove <패키지>'); process.exit(1); }
  args.forEach(remove);
};
