// Addresses that moved. tools/serve.mjs sends visitors on, and tools/check.mjs tests every rule here.
// Files under an old address move with it, and so does the query (?theme=).
export const REDIRECTS = [["/system/kit", "/system/design/kit"]]; // moved in JS7-1196

/** Where an address lives now, or null if it hasn't moved. Takes a path with its query, as in req.url. */
export function redirect(url) {
  const { pathname, search } = new URL(url, "http://x");
  for (const [from, to] of REDIRECTS) if (pathname === from || pathname.startsWith(`${from}/`)) return `${to}${pathname.slice(from.length) || "/"}${search}`;
  return null;
}
