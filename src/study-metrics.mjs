// Pure metric normalization for case studies — used by build.mjs and tools/content-test.mjs.
// Guide: dev-resources/METRICS.md.

/** Normalize a study's metrics (see dev-resources/METRICS.md).
 *  headlines: the card's rotating headline metrics. Read from a `headline_metrics:` list
 *  ({ value, label } items, any length) if present, else from the legacy
 *  headline_metric/_label + headline_metric_alt/_label_alt pairs. Blank or missing entries
 *  are dropped, so 0 → no card metric, 1 → static metric, 2+ → auto-rotating metric.
 *  metrics: the study page's "Impact at a glance" readouts, blanks dropped. */
export const filled = (m) => m && String(m.value ?? "").trim() && String(m.label ?? "").trim();
export function studyMetrics(d) {
  const legacy = [{ value: d.headline_metric, label: d.headline_label }, { value: d.headline_metric_alt, label: d.headline_label_alt }];
  const headlines = (Array.isArray(d.headline_metrics) ? d.headline_metrics : legacy).filter(filled);
  return { headlines, metrics: (Array.isArray(d.metrics) ? d.metrics : []).filter(filled) };
}
