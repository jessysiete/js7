// The order of the versions on /system/history/ — shared by site.js (inlined at build) and tools/history-test.mjs.

/** The order an address asks for: "newest" with ?order=newest, and "oldest" for anything else. */
export function orderFrom(search) {
  return new URLSearchParams(search).get("order") === "newest" ? "newest" : "oldest";
}

/** A sorted copy of items by `since`, an ISO date. Equal dates keep their order, and so does a list where any item has no date. */
export function inOrder(items, order) {
  if (items.some((x) => !x.since)) return [...items];
  const way = order === "newest" ? -1 : 1;
  return [...items].sort((a, b) => way * (a.since < b.since ? -1 : a.since > b.since ? 1 : 0));
}
