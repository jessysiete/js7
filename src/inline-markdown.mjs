// Inline Markdown: used by build.mjs for study text and by tools/link-test.mjs.

/** Escape text for HTML content and attribute values. */
export const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Inline Markdown: code, strong, em, links. Escapes first; code spans are protected.
 *  ctx.href maps a link target to its URL; siteUrl decides which links are external. */
export function inlineMarkdown(text, ctx, siteUrl) {
  const codes = [];
  let s = esc(text).replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = s
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^\w*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
      const href = ctx.href(u.replace(/&amp;/g, "&"));
      // Strip unsupported protocols (javascript:, data:, …); allow relative paths and http/mailto/tel.
      if (/^[a-z][a-z0-9+.-]*:/i.test(href) && !/^(https?:|mailto:|tel:)/i.test(href)) return t;
      const ext = /^https?:\/\//i.test(href) && new URL(href, siteUrl).origin !== new URL(siteUrl).origin;
      return ext
        ? `<a href="${esc(href)}" class="external-link" target="_blank" rel="noopener noreferrer" title="Opens in a new tab">${t}<span class="external-link-icon" aria-hidden="true">↗</span><span class="sr"> (opens in a new tab)</span></a>`
        : `<a href="${esc(href)}">${t}</a>`;
    });
  return s.replace(/\u0000(\d+)\u0000/g, (_, n) => `<code>${codes[n]}</code>`);
}
