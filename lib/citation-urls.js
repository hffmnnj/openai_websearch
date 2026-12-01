const WRAPPED_LINK = /(\]\(|<)(https?:\/\/[^\s<>"'`()|\\]+)([)>])/gi;
const BARE_LINK = /(^|[\s|])(https?:\/\/[^\s<>"'`()|\\]+)(?=$|[\s|])/gi;
const TRACKING_PAIR = /^utm_[a-z0-9_]+=[a-z0-9._~-]*[a-z0-9_~-]$/i;

function compactUrl(url) {
  const query = url.indexOf('?');
  const hash = url.indexOf('#');
  if (query < 0 || (hash >= 0 && hash < query)) return url;

  // An unknown parameter can affect routing or sign the entire query. Do not
  // parse and reserialize its bytes, or remove only part of a mixed query.
  const pairs = url.slice(query + 1, hash < 0 ? undefined : hash).split('&');
  if (!pairs.every((pair) => TRACKING_PAIR.test(pair))) return url;
  try {
    const parsed = new URL(url);
    if (parsed.username || parsed.password) return url;
  } catch {
    return url;
  }
  return url.slice(0, query) + (hash < 0 ? '' : url.slice(hash));
}

/** Compact only recognized citation URL tokens; keep surrounding text intact. */
export function stripCitationTracking(text) {
  return text
    .replace(WRAPPED_LINK, (match, open, url, close) =>
      (open === '<' ? close === '>' : close === ')') ? open + compactUrl(url) + close : match)
    .replace(BARE_LINK, (_, space, url) => space + compactUrl(url));
}
