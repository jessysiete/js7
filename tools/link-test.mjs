// Unit tests for Markdown links in study text (src/inline-markdown.mjs). No DOM, no deps, no build needed.
// build.mjs renders with the same module, so these guard the real link handling:
//   - an unsafe address (javascript:, data:, anything but http(s), mailto, tel) renders as plain text
//   - a link to another site opens in a new tab, with an icon and screen-reader text
//   - a link within this site, mailto: and tel: stay plain links
import { inlineMarkdown } from "../src/inline-markdown.mjs";

let fails = 0;
const eq = (name, got, want) => { if (got !== want) { fails++; console.error(`✗ ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); } };

const SITE = "https://jessysiete.com";
// Same mapping as a study page: a bare slug is another study, anything else is used as written.
const ctx = { href: (u) => (/^[a-z0-9-]+$/.test(u) ? `/work/${u}/` : u) };
const render = (md) => inlineMarkdown(md, ctx, SITE);
const plain = (href) => `<a href="${href}">text</a>`;
const external = (href) => `<a href="${href}" class="external-link" target="_blank" rel="noopener noreferrer" title="Opens in a new tab">text<span class="external-link-icon" aria-hidden="true">↗</span><span class="sr"> (opens in a new tab)</span></a>`;

// unsafe addresses → text only
for (const href of ["javascript:alert", "JavaScript:alert", "data:text/html,hi", "vbscript:msgbox", "file:///etc/hosts", "ftp://other.site/x"]) eq(`${href} renders as text`, render(`[text](${href})`), "text");

// another site → external markup
for (const href of ["https://other.site", "http://other.site/page", "HTTPS://other.site/", "https://other.site/a#b", "https://jessysiete.com.other.site/", "http://jessysiete.com/"]) eq(`${href} is external`, render(`[text](${href})`), external(href));
eq("& in an external address is escaped once", render("[text](https://other.site/?a=1&b=2)"), external("https://other.site/?a=1&amp;b=2"));

// this site, mail and phone → plain link
for (const href of ["https://jessysiete.com/", "https://jessysiete.com/work/zero-to-one/", "HTTPS://JESSYSIETE.COM/system/", "/work/zero-to-one/", "#decisions", "mailto:someone@example.com", "tel:+15550100"]) eq(`${href} is a plain link`, render(`[text](${href})`), plain(href));
eq("a bare slug links to that study", render("[text](zero-to-one)"), plain("/work/zero-to-one/"));

// quotes can't break out of the attribute, and code spans aren't links
eq("a quote in the address can't end the attribute", render('[text](https://other.site/"x)').includes('/"x'), false);
eq("a link inside a code span stays code", render("`[text](https://other.site)`"), "<code>[text](https://other.site)</code>");

console.log(fails ? `links: ${fails} failure(s)` : "links: all unsafe, external and same-site cases ok");
process.exit(fails ? 1 : 0);
