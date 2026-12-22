// Who has to be asked before analytics runs: visitors in the EEA, the UK and Switzerland (JS7-1119).
// Pure data + one function, inlined into every page's <head> by build.mjs; tested in tools/consent-test.mjs.
// The site is static and gets no country signal, so the browser's time zone decides. When it can't
// tell (UTC, a missing or unknown zone), it asks: a banner nobody needed beats a cookie nobody agreed to.

// ISO codes for Google's consent defaults: the EEA, the UK, Switzerland, and the French regions
// outside Europe that belong to the EU but have their own code.
export const CONSENT_REGIONS = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH", "AX", "GF", "GP", "MQ", "MF", "RE", "YT"];

// EEA places whose zone name starts like a zone that isn't asked.
const ASK_ZONES = ["Africa/Ceuta", "America/Cayenne", "America/Guadeloupe", "America/Marigot", "America/Martinique", "Asia/Famagusta", "Asia/Nicosia", "Indian/Mayotte", "Indian/Reunion"];

// Everything outside these prefixes is asked: Europe/*, Atlantic/* (Canaries, Madeira, Azores, Iceland), UTC, unknown.
export function needsConsent(timeZone) {
  if (ASK_ZONES.includes(timeZone)) return true;
  return !/^(Africa|America|Antarctica|Asia|Australia|Canada|Indian|Pacific|US)\/./.test(timeZone || "");
}
