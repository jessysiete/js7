// site.js — progressive enhancement only. Every page is complete without it.
// style + dark/light mode · role-lens filter · command palette · copy + toasts ·
// boot typing · hash router for the single-file bundle.
{
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} },
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bundle = root.dataset.mode === "bundle";

  /* ── toasts ── */
  const toast = (title, message = "") => {
    const host = $(".toasts");
    if (!host) return;
    const t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    const strong = document.createElement("strong");
    strong.textContent = title;
    t.append(strong);
    if (message) { const s = document.createElement("span"); s.textContent = message; t.append(s); }
    host.append(t);
    let timer;
    const arm = () => { timer = setTimeout(() => t.remove(), 5000); };
    t.addEventListener("mouseenter", () => clearTimeout(timer));
    t.addEventListener("mouseleave", arm);
    arm();
  };

  /* ── style and mode ── */
  // Two separate choices, saved separately: a style (js7-style) and a mode, dark or light (js7-theme, an old name
  // kept so nobody's saved choice is lost). Only the visitor changes either. The build lists the styles in the panel.
  const STYLES = $$("[data-set-style]").map((b) => ({ id: b.dataset.setStyle, label: b.textContent.replace(/^Aa/, "").trim() }));
  const MODES = ["dark", "light"];
  const currentStyle = () => root.dataset.style || STYLES[0].id;
  const syncStatus = () => {
    const mode = root.dataset.colorMode || "dark";
    $$("[data-set-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setMode === mode)));
    const style = currentStyle();
    $$("[data-set-style]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setStyle === style)));
    $$("[data-look-now]").forEach((o) => (o.textContent = `${STYLES.find((s) => s.id === style)?.label} · ${mode === "dark" ? "Dark" : "Light"}`));
    $$("[data-status-style]").forEach((o) => (o.textContent = style));
    $$("[data-status-mode]").forEach((o) => (o.textContent = mode));
    // browser chrome colour and favicon follow the style (values are data-* attributes from the build)
    $$('meta[name="theme-color"]').forEach((m) => { if (m.dataset[style]) m.content = m.dataset[style]; });
    $$('link[rel="icon"]').forEach((l) => { if (l.dataset[style]) l.href = l.dataset[style]; });
  };
  const transition = (apply) => { document.startViewTransition && !reduced ? document.startViewTransition(apply) : apply(); };
  const setMode = (mode) => {
    if (!MODES.includes(mode)) return;
    transition(() => { root.dataset.colorMode = mode; store.set("js7-theme", mode); syncStatus(); });
  };
  const setStyle = (style) => {
    if (!STYLES.some((s) => s.id === style)) return;
    transition(() => { root.dataset.style = style; store.set("js7-style", style); syncStatus(); });
  };
  const cycleStyle = () => setStyle(STYLES[(STYLES.findIndex((s) => s.id === currentStyle()) + 1) % STYLES.length].id);
  const cycleMode = () => setMode(MODES[(MODES.indexOf(root.dataset.colorMode || "dark") + 1) % MODES.length]);
  document.addEventListener("click", (e) => {
    const s = e.target.closest("[data-set-mode]");
    if (s) setMode(s.dataset.setMode);
    if (e.target.closest("[data-cycle-mode]")) { cycleMode(); toast(`Mode: ${root.dataset.colorMode || "dark"}`); }
    const look = e.target.closest("[data-set-style]");
    if (look) setStyle(look.dataset.setStyle);
    if (e.target.closest("[data-cycle-style]")) { cycleStyle(); toast(`Style: ${STYLES.find((s) => s.id === currentStyle()).label}`); }
  });
  syncStatus();
  // A page that was prerendered, or restored by the Back button, can be older than the visitor's last choice.
  const restore = () => {
    const style = store.get("js7-style"), mode = store.get("js7-theme");
    if (STYLES.some((s) => s.id === style)) root.dataset.style = style;
    if (MODES.includes(mode)) root.dataset.colorMode = mode;
    syncStatus();
  };
  document.addEventListener("prerenderingchange", restore);
  addEventListener("pageshow", (e) => { if (e.persisted) restore(); });

  /* ── the menu bar's style panel ── */
  const lookBtn = $("[data-look-toggle]"), lookPanel = $("#look-panel");
  if (lookBtn && lookPanel) {
    const show = (open) => { lookPanel.hidden = !open; lookBtn.setAttribute("aria-expanded", String(open)); };
    const outside = (el) => !lookPanel.contains(el) && !lookBtn.contains(el);
    lookBtn.addEventListener("click", () => show(lookPanel.hidden));
    document.addEventListener("click", (e) => { if (!lookPanel.hidden && outside(e.target)) show(false); });
    // Escape closes it and puts focus back on the button; tabbing out closes it too.
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || lookPanel.hidden) return;
      const hadFocus = !outside(document.activeElement);
      show(false);
      if (hadFocus) lookBtn.focus();
    });
    lookPanel.addEventListener("focusout", (e) => { if (e.relatedTarget && outside(e.relatedTarget)) show(false); });
  }

  /* ── analytics events ── */
  // gtag() and analyticsConsent are defined in the page head (build.mjs, analytics()); the single-file
  // artifact has neither. Without consent nothing is queued, so a later Accept can't send old clicks.
  const track = (event, params) => { if (window.analyticsConsent?.granted && typeof gtag === "function") gtag("event", event, params); };

  /* ── analytics consent banner ── */
  // Opens by itself only when this visitor has to be asked and hasn't chosen; "Cookie settings" reopens it.
  const consent = window.analyticsConsent;
  const banner = $("#consent");
  if (consent && banner) {
    const now = $("[data-consent-now]", banner);
    let opener = null;
    // Pinned to the bottom, except on short screens, where it sits at the top of the page (site.css).
    const pinned = () => getComputedStyle(banner).position === "fixed";
    // Reserve the banner's height so it never hides the focused element or the end of the page.
    const reserve = () => root.style.setProperty("--consent-h", banner.hidden || !pinned() ? "0px" : `${Math.ceil(innerHeight - banner.getBoundingClientRect().top)}px`);
    const close = () => {
      const hadFocus = banner.contains(document.activeElement), preventScroll = pinned();
      banner.hidden = true;
      reserve();
      if (hadFocus) (opener || $("#main"))?.focus({ preventScroll: preventScroll || !opener });
      opener = null;
    };
    const choose = (v) => {
      consent.set(v);
      close();
      toast(v === "granted" ? "Analytics on" : "Analytics off", "Change it anytime in Cookie settings.");
    };
    document.addEventListener("click", (e) => {
      const open = e.target.closest("[data-consent-open]");
      if (!open) return;
      opener = open;
      now.textContent = `Analytics is ${consent.granted ? "on" : "off"} now.`;
      now.hidden = false;
      banner.hidden = false;
      reserve();
      banner.focus({ preventScroll: pinned() });
    });
    $$("[data-consent]", banner).forEach((b) => b.addEventListener("click", () => choose(b.dataset.consent)));
    // Closing without choosing never turns analytics on: it's a reject the first time, no change after that.
    const dismiss = () => (consent.granted || consent.choice ? close() : choose("denied"));
    $("[data-consent-close]", banner).addEventListener("click", dismiss);
    banner.addEventListener("keydown", (e) => { if (e.key === "Escape") dismiss(); });
    addEventListener("consentchange", close); // chosen in another tab, or before this page was shown
    addEventListener("resize", reserve);
    if (!consent.choice && !consent.granted) { banner.hidden = false; reserve(); }
  }

  /* ── copy ── */
  // Resolves to true only when the text reached the clipboard, so a blocked copy is never counted.
  const copy = async (text, label = "Copied", message = text) => {
    try { await navigator.clipboard.writeText(text); }
    catch { toast("Copy blocked by the browser", message); return false; }
    toast(label, message);
    return true;
  };
  const copyAndTrack = async (text, label, event, location) => { if (await copy(text, label)) track(event, { location }); };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-copy]");
    if (b?.dataset.track) copyAndTrack(b.dataset.copy, b.dataset.copyLabel, b.dataset.track, b.dataset.trackLocation);
    else if (b) copy(b.dataset.copy, b.dataset.copyLabel);
    const c = e.target.closest("[data-copy-code]");
    if (c) copy(c.closest(".code").querySelector("code").textContent, "Code copied", c.previousElementSibling?.textContent);
  });

  /* ── role lens filter ── */
  const lensButtons = $$("[data-lens]");
  const applyLens = (id) => {
    lensButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lens === id)));
    const items = $$(".work-item");
    let shown = 0;
    items.forEach((w) => { const on = id === "all" || w.dataset.lenses.split(" ").includes(id); w.hidden = !on; shown += on; });
    $$(".lens-count").forEach((o) => (o.textContent = `${shown} of ${items.length} shown`));
  };
  lensButtons.forEach((b) => b.addEventListener("click", () => applyLens(b.dataset.lens)));

  /* ── metric rotator: auto-advance, pause on hover/focus, dot controls ── */
  $$(".metric-rotator[data-rotate]").forEach((rot) => {
    const slides = $$("[data-metric-slide]", rot);
    const dots = $$("[data-metric-dot]", rot);
    if (slides.length < 2) return;
    let idx = 0, timer = null, paused = false;
    const render = () => {
      slides.forEach((s, i) => s.setAttribute("aria-hidden", String(i !== idx)));
      dots.forEach((d, i) => d.setAttribute("aria-pressed", String(i === idx)));
    };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    const start = () => { stop(); if (!reduced && !paused && slides.length > 1) timer = setInterval(() => { idx = (idx + 1) % slides.length; render(); }, 5000); };
    const pause = () => { paused = true; stop(); };
    const resume = () => { paused = false; start(); };
    dots.forEach((d, i) => d.addEventListener("click", () => { idx = i; render(); }));
    rot.addEventListener("pointerenter", pause);
    rot.addEventListener("pointerleave", resume);
    rot.addEventListener("focusin", pause);
    rot.addEventListener("focusout", resume);
    render();
    start();
  });

  /* ── boot typing (decorative: the full text is in the HTML) ── */
  const typed = $("[data-type]");
  if (typed && !reduced && !store.get("js7-booted")) {
    const text = typed.textContent;
    typed.textContent = "";
    let i = 0;
    const tick = () => { typed.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(tick, 28); };
    setTimeout(tick, 350);
    store.set("js7-booted", "1");
  }

  /* ── bundle router: one HTML file, views addressed by #name ── */
  const views = $$("[data-view]");
  const show = () => {
    if (!bundle) return;
    const hash = decodeURIComponent(location.hash.slice(1)) || "top";
    let view = views.find((v) => v.dataset.view === hash);
    let target = null;
    if (!view) { target = document.getElementById(hash); view = target?.closest("[data-view]") || views[0]; }
    views.forEach((v) => (v.hidden = v !== view));
    $$("[data-status-path]").forEach((o) => (o.textContent = view.dataset.path));
    $$(".menu-link").forEach((a) => a.removeAttribute("aria-current"));
    const section = view.dataset.view === "system" ? "system" : view.dataset.view === "top" ? (["work", "skills", "about"].includes(hash) ? hash : null) : "work";
    if (section) $(`.menu-link[data-section="${section}"]`)?.setAttribute("aria-current", "page");
    const h1 = $("h1", view);
    document.title = view.dataset.view === "top" ? "Jessica Mendez Portfolio" : `${h1?.textContent || ""} · Jessica Mendez`;
    if (target && target !== view) target.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  };
  if (bundle) { addEventListener("hashchange", show); show(); }

  /* ── scrollspy: active nav dot on the multipage home page ──
     In bundle mode show() sets aria-current; the deployed site is multipage, so the home
     sections (work/skills/about) need a scrollspy to light their nav dot like System's. */
  if (!bundle) {
    const spied = ["work", "skills", "about"]
      .map((id) => ({ id, el: document.getElementById(id), link: $(`.menu-link[data-section="${id}"]`) }))
      .filter((s) => s.el && s.link);
    const menu = $(".menubar");
    if (spied.length && menu) {
      // Threshold-line scrollspy (pickActive): the active section is the last one whose top has
      // reached the line where anchor jumps land — scroll-padding-top. Matching that line exactly
      // avoids an off-by-one on tap (the jumped-to section lands on it) and a dead zone on short
      // viewports with tall sections. Falls back to the menu-bar bottom if the padding is unset.
      let queued = false;
      const sync = () => {
        queued = false;
        const pad = parseFloat(getComputedStyle(root).scrollPaddingTop);
        const line = (Number.isFinite(pad) ? pad : menu.getBoundingClientRect().bottom) + 2;
        const activeId = pickActive(spied.map((s) => ({ id: s.id, top: s.el.getBoundingClientRect().top })), line);
        spied.forEach((s) => (s.id === activeId ? s.link.setAttribute("aria-current", "page") : s.link.removeAttribute("aria-current")));
      };
      const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(sync); } };
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", onScroll);
      addEventListener("hashchange", () => requestAnimationFrame(sync));
      sync();
    }
  }

  /* ── reading progress on case studies: a shape per section, in the location bar ──
     Outline: still to read. Part filled: the current section. Solid: read. Decorative, so the CSS shows it
     only in styles with shapes. */
  $$("[data-read-progress]").forEach((bar) => {
    const marks = $$("[data-reads]", bar).map((mark) => ({ mark, section: document.getElementById(mark.dataset.reads) })).filter((m) => m.section);
    if (!marks.length) return;
    let queued = false;
    const sync = () => {
      queued = false;
      if (bar.closest("[data-view][hidden]")) return; // bundle: another view is showing
      // just under where a jump lands, so the section jumped to is the current one, even on a tall screen
      const line = bar.closest(".locationbar").getBoundingClientRect().bottom + 96;
      const atEnd = scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 2;
      readShares(marks.map((m) => m.section.getBoundingClientRect()), line, atEnd).forEach((share, i) => {
        // the current shape always shows some fill and some outline; with reduced motion it holds still at half
        const shown = share === 0 || share === 1 ? share : reduced ? 0.5 : 0.2 + share * 0.7;
        marks[i].mark.style.setProperty("--read", `${Math.round(shown * 100)}%`);
      });
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(sync); } };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    if (bundle) addEventListener("hashchange", queue);
    bar.hidden = false;
    sync();
  });

  /* ── the sort on /system/history/ ── the choice stays in the address, so it's kept after opening a screenshot and in a shared link */
  const historySort = $("[data-history-sort]");
  if (historySort) {
    const place = (parent, selector, order) => parent.append(...inOrder($$(selector, parent).map((el) => ({ el, since: el.dataset.since })), order).map((x) => x.el));
    const show = (order) => {
      const versions = $(".versions");
      place(versions, ".version", order);
      $$(".version", versions).forEach((v) => place(v, ".stage", order));
      $$("[data-order]", historySort).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.order === order)));
    };
    historySort.addEventListener("click", (e) => {
      const order = e.target.closest("[data-order]")?.dataset.order;
      if (!order) return;
      show(order);
      const url = new URL(location.href);
      if (order === "newest") url.searchParams.set("order", order); else url.searchParams.delete("order");
      history.replaceState(history.state, "", url);
    });
    if (orderFrom(location.search) === "newest") show("newest");
    historySort.hidden = false;
  }

  /* ── command palette ── */
  const dlg = $("#palette");
  const input = $("#palette-q");
  const list = $("#palette-list");
  const href = (id) => (bundle ? `#${id}` : id === "top" ? "/" : id === "system" ? "/system/design/" : `/work/${id}/`);
  const go = (u) => { if (bundle || u.startsWith("#")) location.hash = u.replace(/^.*#/, ""); else location.href = u; };
  let workIndex = [];
  try { workIndex = JSON.parse($("#work-index")?.textContent || "[]"); } catch {}
  // group = the eyebrow shown on touch screens; hint = the path shown on desktop; search = extra words that find it, never shown
  const commands = [
    { group: "Navigate", label: "Home", hint: "~", run: () => go(href("top")) },
    ...workIndex.map((w) => ({ group: "Work", label: w.title, hint: `~/work/${w.slug}`, run: () => go(href(w.slug)) })),
    ...(bundle ? [] : [{ group: "Navigate", label: "How this site is built", hint: "~/system", run: () => go("/system/") }]),
    { group: "Navigate", label: "Design system", hint: bundle ? "~/system" : "~/system/design", run: () => go(href("system")) },
    // pages the single-file build doesn't include
    ...(bundle ? [] : [
      { group: "Navigate", label: "Design system kit", hint: "~/system/design/kit", run: () => go("/system/design/kit/") },
      { group: "Navigate", label: "AI agents", hint: "~/system/agents", run: () => go("/system/agents/") },
      { group: "Navigate", label: "Site history", hint: "~/system/history", search: "versions timeline", run: () => go("/system/history/") },
      { group: "Navigate", label: "Source code", hint: "~/system/source", search: "github", run: () => go("/system/source/") },
      { group: "Navigate", label: "Changelog", hint: "/changelog/", run: () => go("/changelog/") },
      { group: "Navigate", label: "Privacy", hint: "/privacy/", run: () => go("/privacy/") },
    ]),
    ...STYLES.map((s) => ({ group: "Style", label: `${s.label} style`, hint: "style", search: "theme", run: () => setStyle(s.id) })),
    { group: "Mode", label: "Dark mode", hint: "mode", search: "theme", run: () => setMode("dark") },
    { group: "Mode", label: "Light mode", hint: "mode", search: "theme", run: () => setMode("light") },
    { group: "Contact", label: "Copy email address", hint: "jessica@jessysiete.com", run: () => copyAndTrack("jessica@jessysiete.com", "Email copied", "copy_email", "palette") },
  ];
  let matches = commands, active = 0;
  const render = () => {
    matches = filterCommands(commands, input.value);
    active = clampActive(active, matches.length);
    list.replaceChildren(...matches.map((c, i) => {
      const li = document.createElement("li");
      li.id = `cmd-${i}`;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(i === active));
      const part = (cls, text, hidden) => { const el = document.createElement("span"); el.className = cls; el.textContent = text; if (hidden) el.setAttribute("aria-hidden", "true"); return el; };
      li.append(part("cmd-group", c.group), part("cmd-label", c.label), part("cmd-hint", c.hint), part("cmd-go", "›", true));
      li.addEventListener("click", () => run(i));
      // hover moves the selection, so the mouse and the arrow keys share one highlight
      li.addEventListener("mousemove", () => { if (active !== i) select(i); });
      return li;
    }));
    if (!matches.length) { const li = document.createElement("li"); li.textContent = "command not found"; list.append(li); }
    input.setAttribute("aria-activedescendant", matches.length ? `cmd-${active}` : "");
    $(`#cmd-${active}`, list)?.scrollIntoView({ block: "nearest" });
  };
  const select = (i) => {
    active = i;
    $$("[role=option]", list).forEach((li, j) => li.setAttribute("aria-selected", String(j === i)));
    input.setAttribute("aria-activedescendant", `cmd-${i}`);
  };
  // touch screens: don't summon the on-screen keyboard until the search field is tapped
  const touch = () => matchMedia("(hover: none) and (pointer: coarse)").matches;
  const run = (i) => { const c = matches[i]; dlg.close(); c?.run(); };
  const open = () => { if (!dlg || dlg.open) return; input.value = ""; active = 0; render(); dlg.showModal(); if (touch()) dlg.querySelector(".palette-list")?.focus({ preventScroll: true }); else input.focus(); };
  if (dlg) {
    $$("[data-open-palette]").forEach((b) => b.addEventListener("click", open));
    input.addEventListener("input", () => { active = 0; render(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { active = stepActive(active, 1, matches.length); render(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { active = stepActive(active, -1, matches.length); render(); e.preventDefault(); }
      else if (e.key === "Enter") { e.preventDefault(); run(active); }
    });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    $$("[data-close-palette]", dlg).forEach((b) => b.addEventListener("click", () => dlg.close()));
    // phones: swipe the sheet's header down to dismiss it
    const head = $(".palette-head", dlg);
    let y0 = null;
    head?.addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; }, { passive: true });
    head?.addEventListener("touchend", (e) => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 60) dlg.close(); y0 = null; });
    document.addEventListener("keydown", (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); open(); }
    });
  }

  /* ── /system/design/kit/: the cards' theme, which is one style in one mode (teletype-dark) ── */
  const kitBtns = $$("[data-kit-theme]");
  if (kitBtns.length) {
    const frames = $$(".kit-frame");
    const root = document.documentElement;
    const mode = root.dataset.colorMode || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const valid = (t) => kitBtns.some((b) => b.dataset.kitTheme === t);
    const asked = new URLSearchParams(location.search).get("theme"); // deep link: /system/design/kit/?theme=teletype-light
    let current = valid(asked) ? asked : `${root.dataset.style || "teletype"}-${mode}`;
    if (!valid(current)) current = kitBtns[0].dataset.kitTheme;
    // Fit each frame to its card. The html box is measured, not scrollHeight, which never drops below the
    // frame's own height and would leave a gap when a card gets shorter (a phone turned sideways).
    const fit = (f) => { const d = f.contentDocument; if (d?.body) f.style.height = `${Math.ceil(d.documentElement.getBoundingClientRect().height)}px`; };
    const paint = (f) => { const d = f.contentDocument?.documentElement; if (d) { d.dataset.theme = current; requestAnimationFrame(() => fit(f)); } };
    const set = (t) => { current = t; kitBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.kitTheme === t))); frames.forEach(paint); };
    frames.forEach((f) => f.addEventListener("load", () => {
      paint(f);
      if (f.contentDocument?.body && "ResizeObserver" in window) new ResizeObserver(() => fit(f)).observe(f.contentDocument.body);
    }));
    kitBtns.forEach((b) => b.addEventListener("click", () => set(b.dataset.kitTheme)));
    set(current);
  }

  /* ── sticky chrome offsets ── */
  // Keep the location bar pinned right under the menu bar and anchor jumps clear of both, at any
  // breakpoint. CSS ships static fallbacks; this measures the real bars (the menu bar wraps taller
  // on narrow screens) into --menubar-h / --chrome-offset.
  const menubar = $(".menubar");
  if (menubar) {
    const locbar = () => $(".locationbar:not([hidden])") || (bundle ? $('[data-view]:not([hidden]) .locationbar') : $(".locationbar"));
    const setOffsets = () => {
      const mh = Math.round(menubar.getBoundingClientRect().height);
      const lb = locbar();
      const lh = lb ? Math.round(lb.getBoundingClientRect().height) : 0;
      root.style.setProperty("--menubar-h", `${mh}px`);
      const row = $$(".side-fold > summary").find((x) => x.offsetHeight && getComputedStyle(x.parentElement).position === "sticky");
      root.style.setProperty("--fold-top", `${mh + lh - 2}px`); // the location bar sits 2px up, under the menu bar
      root.style.setProperty("--chrome-offset", `${mh + lh + (row ? row.offsetHeight : 0)}px`);
    };
    setOffsets();
    addEventListener("resize", setOffsets);
    addEventListener("load", setOffsets);
    if ("ResizeObserver" in window) new ResizeObserver(setOffsets).observe(menubar);
    if (bundle) addEventListener("hashchange", () => requestAnimationFrame(setOffsets));
  }

  /* ── the System menu at the side: near the end of a page the footer leaves it less room, so its list gets
     shorter and scrolls, instead of sliding up under the location bar ── */
  $$(".side-nav").forEach((nav) => {
    const win = $(".window", nav), list = $(".side-list", nav), GAP = 16, LEAST = 88; // two links
    let waiting = false;
    const fit = () => {
      waiting = false;
      if (!win.offsetHeight || getComputedStyle(win).position !== "sticky") { list.style.maxHeight = ""; return; }
      const top = parseFloat(getComputedStyle(win).top), rest = win.offsetHeight - list.offsetHeight;
      const room = Math.min(innerHeight - GAP, nav.getBoundingClientRect().bottom) - top - rest;
      const short = room < list.scrollHeight;
      list.style.maxHeight = short ? `${Math.max(Math.floor(room), LEAST)}px` : "";
      const here = short && $("[aria-current]", list);
      if (here && !list.contains(document.activeElement)) list.scrollTop = here.offsetTop - list.offsetTop + here.offsetHeight - list.clientHeight;
    };
    const queue = () => { if (!waiting) { waiting = true; requestAnimationFrame(fit); } };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    addEventListener("load", queue);
    fit();
  });

  /* ── the folded page menu: closes after a jump on the same page, on Escape, and on a tap or Tab elsewhere ──
     Safari doesn't focus a link when it's pressed: the focus goes to <main> instead. So a lost focus only counts
     after the Tab key. Closing on any lost focus hid the link before the click reached it. */
  $$(".side-fold").forEach((fold) => {
    fold.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a?.hash && a.pathname === location.pathname) setTimeout(() => { fold.open = false; }); });
    addEventListener("pagehide", () => { fold.open = false; }); // so Back doesn't return to an open menu
    fold.addEventListener("keydown", (e) => { if (e.key === "Escape" && fold.open) { fold.open = false; fold.firstElementChild.focus({ preventScroll: true }); } });
    document.addEventListener("click", (e) => { if (!fold.contains(e.target)) fold.open = false; });
    document.addEventListener("keyup", (e) => { if (e.key === "Tab" && !fold.contains(document.activeElement)) fold.open = false; });
  });

  /* ── /system/design/kit/: lazy-load each file's source the first time its row is expanded ── */
  $$(".kit-file-d").forEach((d) => {
    const code = $("code[data-file-src]", d);
    if (!code) return;
    let loaded = false;
    d.addEventListener("toggle", async () => {
      if (!d.open || loaded) return;
      loaded = true;
      code.textContent = "Loading…";
      try {
        const res = await fetch(code.dataset.fileSrc);
        if (!res.ok) throw new Error(res.status);
        // One block per line, so a wrapped line continues under its own indent (plus 2) and doesn't read as a
        // new line. Each keeps its line break: Copy reads textContent and gets the file unchanged.
        code.replaceChildren(...(await res.text()).split(/(?<=\n)/).map((line) => {
          const el = document.createElement("span");
          el.className = "code-line";
          el.style.setProperty("--hang", `${line.match(/^ */)[0].length + 2}ch`);
          el.textContent = line;
          return el;
        }));
      } catch {
        loaded = false; // let a later expand retry
        code.textContent = "Couldn't load the file — use “Open raw” above.";
      }
    });
  });

  /* ── /system/source/: the live contrast checker, on the same math the tests use ── */
  const demo = $("[data-contrast-demo]");
  if (demo) {
    const looks = JSON.parse($("[data-cd-looks]", demo).textContent), look = $("[data-cd-look]", demo), pairs = $$("[data-cd-pair]", demo);
    const colors = {}, NAMES = { small: "small text", large: "large text", ui: "UI components" };
    let chosen = 0; // the pair picked last
    // Both scales are kept as they are, not rounded, so moving one slider never shifts the others.
    const set = (id, color, hsl = hslOf(color)) => {
      if (!hsl[1] && colors[id]) hsl[0] = colors[id].hsl[0]; // a gray has no hue of its own, so keep the last one
      colors[id] = { hex: color, hsl, rgb: rgbOf(color) };
    };
    const mark = (id, bad) => { $(`[data-cd-hex="${id}"]`, demo).setAttribute("aria-invalid", String(bad)); $(`[data-cd-help="${id}"]`, demo).hidden = !bad; };
    /** Shows the colors everywhere except in `from`, the field being typed in. */
    const show = (from) => {
      const r = ratio(colors.fg.hex, colors.bg.hex), sample = $("[data-cd-sample]", demo);
      $("[data-cd-ratio]", demo).textContent = showRatio(r);
      sample.style.color = colors.fg.hex;
      sample.style.backgroundColor = colors.bg.hex;
      for (const id in colors) {
        $(`[data-cd-pick="${id}"]`, demo).value = colors[id].hex;
        const field = $(`[data-cd-hex="${id}"]`, demo);
        if (field !== from) { field.value = colors[id].hex; mark(id, false); }
      }
      $$("[data-cd-scale]", demo).forEach((x) => {
        const { cdScale, cdColor, cdPart, unit } = x.dataset, v = String(Math.round(colors[cdColor][cdScale][cdPart]));
        if (x !== from) x.value = v;
        if (x.type === "range") x.setAttribute("aria-valuetext", v + unit);
      });
      pairs.forEach((b, i) => {
        const [fg, bg] = looks[look.value][i].split(" "), chip = b.firstElementChild;
        chip.style.color = fg;
        chip.style.backgroundColor = bg;
        b.setAttribute("aria-pressed", String(i === chosen && fg === colors.fg.hex && bg === colors.bg.hex));
      });
      for (const [id, levels] of Object.entries(FLOORS)) for (const [level, floor] of Object.entries(levels)) {
        const b = document.createElement("span"), pass = r >= floor;
        b.className = `badge badge-${pass ? "success" : "error"}`;
        b.textContent = pass ? "✓ Pass" : "✗ Fail";
        $(`[data-cd-result="${id}-${level}"]`, demo).replaceChildren(b);
      }
    };
    // Said once a color is settled, not at every step of a drag.
    const say = () => {
      const r = ratio(colors.fg.hex, colors.bg.hex), aa = Object.keys(FLOORS).filter((id) => r >= FLOORS[id].AA).map((id) => NAMES[id]);
      $("[data-cd-status]", demo).textContent = `Contrast ratio ${showRatio(r)}. ${aa.length ? `Passes AA for ${aa.join(", ")}.` : "Fails AA for everything."}`;
    };
    const load = (i) => { const [fg, bg] = looks[look.value][i].split(" "); chosen = i; set("fg", fg); set("bg", bg); show(); };
    demo.addEventListener("input", (e) => {
      const x = e.target, { cdPick, cdHex, cdScale, cdColor, cdPart } = x.dataset, id = cdPick || cdHex || cdColor;
      if (!id) return;
      if (cdScale) {
        if (x.value === "") return; // still typing
        const parts = [...colors[id][cdScale]];
        parts[cdPart] = Math.min(x.max, Math.max(0, Number(x.value)));
        if (cdScale === "hsl") set(id, fromHsl(parts), parts);
        else set(id, fromRgb(parts));
      } else {
        const color = readHex(x.value);
        if (!color) return;
        set(id, color);
        mark(id, false);
      }
      show(x);
    });
    demo.addEventListener("change", (e) => {
      const id = e.target.dataset.cdHex;
      if (id && !readHex(e.target.value)) return mark(id, true);
      if (e.target === look) load(Math.max(0, pairs.findIndex((b) => b.getAttribute("aria-pressed") === "true")));
      else show();
      say();
    });
    demo.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.cdPair) load(Number(b.dataset.cdPair));
      else if ("cdSwap" in b.dataset) { [colors.fg, colors.bg] = [colors.bg, colors.fg]; show(); }
      else if (b.dataset.cdUse) {
        $$("[data-cd-use]", demo).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        $$("[data-cd-sliders]", demo).forEach((x) => { x.hidden = x.dataset.cdSliders !== b.dataset.cdUse; });
        return;
      }
      say();
    });
    // Starts from the look the visitor has now.
    look.value = `${currentStyle()}-${root.dataset.colorMode || "dark"}`;
    load(0);
    demo.hidden = false;
  }

  /* ── 404: echo the missing path ── */
  const miss = $("[data-404-path]");
  if (miss) miss.textContent = location.pathname;
}
