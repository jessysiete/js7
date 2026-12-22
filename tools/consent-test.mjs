// Unit tests for src/consent.mjs: who sees the analytics consent banner. Runs without a browser or a build.
import { needsConsent, CONSENT_REGIONS } from "../src/consent.mjs";

let fails = 0;
const ok = (name, cond) => { if (!cond) { fails++; console.error(`✗ ${name}`); } };

const ASK = ["Europe/Paris", "Europe/London", "Europe/Zurich", "Europe/Dublin", "Europe/Oslo", "Europe/Vaduz", "Atlantic/Reykjavik", "Atlantic/Canary", "Atlantic/Madeira", "Atlantic/Azores", "Arctic/Longyearbyen", "Asia/Nicosia", "Asia/Famagusta", "Africa/Ceuta", "America/Cayenne", "America/Guadeloupe", "America/Martinique", "Indian/Reunion", "Indian/Mayotte", "GB", "Eire", "Portugal", "CET"];
const UNSURE = ["UTC", "Etc/UTC", "Etc/GMT+5", "", undefined, null, "Nowhere", "America", "America/"];
const SKIP = ["America/New_York", "America/Los_Angeles", "America/Sao_Paulo", "America/Argentina/Buenos_Aires", "US/Eastern", "Canada/Pacific", "Asia/Tokyo", "Asia/Kolkata", "Australia/Sydney", "Africa/Lagos", "Pacific/Auckland", "Indian/Maldives"];

for (const z of ASK) ok(`${z} is asked`, needsConsent(z) === true);
for (const z of UNSURE) ok(`unsure (${JSON.stringify(z)}) is asked`, needsConsent(z) === true);
for (const z of SKIP) ok(`${z} is not asked`, needsConsent(z) === false);

// The 30 EEA countries, the UK and Switzerland all start at "denied" in Google's defaults too.
const EEA = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO".split(" ");
for (const c of [...EEA, "GB", "CH"]) ok(`${c} is in CONSENT_REGIONS`, CONSENT_REGIONS.includes(c));
ok("no region listed twice", new Set(CONSENT_REGIONS).size === CONSENT_REGIONS.length);
ok("the US is not in CONSENT_REGIONS", !CONSENT_REGIONS.includes("US"));

console.log(fails ? `consent: ${fails} failure(s)` : "consent: all region and time-zone cases ok");
process.exit(fails ? 1 : 0);
