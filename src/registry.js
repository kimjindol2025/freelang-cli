'use strict';
const path = require('path');
const fs = require('fs');
const https = require('https');

const LOCAL_REGISTRY = require('../registry.json');
const GOGS_BASE = 'https://gogs.dclub.kr/kim';

function getAll() {
  return LOCAL_REGISTRY.packages;
}

function get(name) {
  return LOCAL_REGISTRY.packages[name] || null;
}

function search(keyword) {
  const kw = keyword.toLowerCase();
  return Object.entries(LOCAL_REGISTRY.packages)
    .filter(([name, pkg]) =>
      name.includes(kw) ||
      pkg.description.toLowerCase().includes(kw) ||
      pkg.category.includes(kw)
    )
    .map(([name, pkg]) => ({ name, ...pkg }));
}

function byCategory(cat) {
  return Object.entries(LOCAL_REGISTRY.packages)
    .filter(([, pkg]) => pkg.category === cat)
    .map(([name, pkg]) => ({ name, ...pkg }));
}

function categories() {
  const cats = new Set(Object.values(LOCAL_REGISTRY.packages).map(p => p.category));
  return [...cats].sort();
}

function repoUrl(name) {
  const pkg = get(name);
  if (!pkg) return null;
  return `${GOGS_BASE}/${pkg.repo}.git`;
}

module.exports = { getAll, get, search, byCategory, categories, repoUrl };
