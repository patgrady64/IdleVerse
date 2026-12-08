// Catalog policy, not a guarantee about a site's content, DNS or redirects.
// Use the same parser for every external activity and directory entry.
const reservedSuffixes = new Set(['localhost', 'local', 'internal', 'lan', 'home', 'test', 'invalid', 'example', 'onion', 'arpa']);
const trackingNames = new Set(['gclid', 'fbclid', 'msclkid']);

export function canonicalWebsiteUrl(value) {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError('Invalid website URL');
  if ([...value].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)) throw new TypeError('Unsafe URL characters');
  const raw = value.trim();
  if (!/^https:\/\//i.test(raw) || /[\s\\]/u.test(raw)) throw new TypeError('Expected a clean HTTPS URL');
  const authority = raw.slice(8).split(/[/?#]/u, 1)[0];
  if (!authority || /[@%]/u.test(authority)) throw new TypeError('Unsafe website authority');
  if (/%(?![0-9a-f]{2})/iu.test(raw) || /%(?:0[0-9a-f]|1[0-9a-f]|7f|5c)/iu.test(raw)) throw new TypeError('Unsafe URL encoding');
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.username || url.password || url.port) throw new TypeError('Expected HTTPS on the default port without credentials');
  const labels = url.hostname.split('.');
  const suffix = labels.at(-1);
  if (labels.length < 2 || reservedSuffixes.has(suffix) || !/[a-z]/u.test(suffix) || url.hostname.length > 253 || labels.some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/u.test(label))) throw new TypeError('Expected a public-style DNS hostname');
  return url.href;
}

// Duplicate identity only: ignore a small set of marketing parameters.
// Never use this value as the actual launch URL. Preserve meaningful query
// order, encoding, path case, nonempty fragments and distinct subdomains.
export function websiteIdentity(value) {
  const canonical = canonicalWebsiteUrl(value);
  const hashIndex = canonical.indexOf('#');
  const fragment = hashIndex < 0 ? '' : canonical.slice(hashIndex);
  const base = hashIndex < 0 ? canonical : canonical.slice(0, hashIndex);
  const queryIndex = base.indexOf('?');
  const path = queryIndex < 0 ? base : base.slice(0, queryIndex);
  const query = queryIndex < 0 ? '' : base.slice(queryIndex + 1);
  const retained = query.split('&').filter(part => {
    const rawName = part.split('=', 1)[0];
    let name;
    try { name = decodeURIComponent(rawName.replace(/\+/gu, ' ')).toLowerCase(); }
    catch { return true; }
    return !name.startsWith('utm_') && !trackingNames.has(name);
  }).join('&');
  return path + (retained ? `?${retained}` : '') + (fragment === '#' ? '' : fragment);
}
