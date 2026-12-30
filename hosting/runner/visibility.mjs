// Keep this module portable between the Worker and the Node build runner.
export function normalizeVisibilityRule(raw) {
  if (typeof raw !== 'string' || /[\p{Cc}\p{Cs}]/u.test(raw)) return null;
  const trimmed = raw.trim();
  if (trimmed.length > 256) return null;
  if (trimmed === '*' || trimmed === '/') return trimmed;
  if (/[:?#%<>"|*]/.test(trimmed)) return null;

  const rule = trimmed.replace(/\\/g, '/').replace(/\/{2,}/g, '/').replace(/^\//, '');
  const path = rule.endsWith('/') ? rule.slice(0, -1) : rule;
  if (path && path.split('/').some(part => !part.trim() || part === '.' || part === '..')) return null;
  return rule;
}

export function normalizeVisibilityList(raw, { defaultRules = [], maxItems = 200 } = {}) {
  const input = raw === undefined ? defaultRules : raw;
  if (!Array.isArray(input) || input.length > maxItems) return null;
  const rules = new Set();
  for (const value of input) {
    const rule = normalizeVisibilityRule(value);
    if (rule === null) return null;
    if (rule) rules.add(rule);
  }
  return [...rules].sort();
}

export function ruleMatchDepth(rule, path) {
  if (rule === '*') return 0;
  if (rule === '/') return path.includes('/') ? -1 : 1;
  if (rule.endsWith('/')) {
    return path.startsWith(rule) ? rule.slice(0, -1).split('/').length * 2 : -1;
  }
  if (path === rule) return rule.split('/').length * 2 + 1;
  if (path.startsWith(`${rule}/`)) return rule.split('/').length * 2;
  return -1;
}

export function isPathVisible(path, include, exclude) {
  const inc = Array.isArray(include) ? include : ['*'];
  const exc = Array.isArray(exclude) ? exclude : [];
  const effectiveInc = inc.length === 0 && !exc.includes('*') ? ['*'] : inc;
  const maxDepth = rules => rules.reduce((depth, rule) => Math.max(depth, ruleMatchDepth(rule, path)), -1);
  const maxInc = maxDepth(effectiveInc);
  return maxInc >= 0 && maxInc > maxDepth(exc);
}

export function isExplicitlyExcluded(path, exclude) {
  return Array.isArray(exclude) && exclude.some(rule => rule !== '*' && ruleMatchDepth(rule, path) >= 0);
}
