'use strict';
const { install, installAll } = require('../installer');

module.exports = function cmdInstall(args) {
  if (args.length === 0) { installAll(); return; }
  args.forEach(install);
};
