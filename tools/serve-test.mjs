// Starts tools/serve.mjs on a free port and checks its answers. Needs a built dist/.
import { spawn } from "node:child_process";
import { createServer, connect } from "node:net";
import { fileURLToPath } from "node:url";

const port = await new Promise((ok) => { const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => ok(port)); }); });
const server = spawn(process.execPath, [fileURLToPath(new URL("./serve.mjs", import.meta.url))], { env: { ...process.env, PORT: port }, stdio: ["ignore", "pipe", "pipe"] });
let stopped = false, errors = 0;
server.on("exit", () => { stopped = true; });
await new Promise((ok) => { server.stdout.once("data", ok); server.once("exit", ok); });

/** Sends the address exactly as written: fetch() would tidy it first. */
const get = (path) => new Promise((ok) => {
  let raw = "";
  const s = connect(port, "localhost", () => s.write(`GET ${path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n`));
  s.on("data", (d) => { raw += d; }).on("error", () => ok({})).on("close", () => ok({ status: Number(raw.split(" ")[1]), location: raw.match(/^location: (.*)\r$/im)?.[1] }));
});
const check = async (path, status, location) => {
  const got = await get(path);
  if (stopped) { errors++; console.error(`✗ serve: ${path} stopped the server`); return; }
  if (got.status !== status || got.location !== location) { errors++; console.error(`✗ serve: ${path} must answer ${status}${location ? ` to ${location}` : ""}, got ${got.status} ${got.location || ""}`); }
};

await check("/", 200);
await check("/no-such-page/", 404);
// A browser may refuse or download an image without the right type.
{ const type = (await fetch(`http://localhost:${port}/history/v1-dark-phone.webp`)).headers.get("content-type"); if (type !== "image/webp") { errors++; console.error(`✗ serve: screenshots must be sent as image/webp, got ${type}`); } }
await check("/system/kit/?theme=teletype-light", 301, "/system/design/kit/?theme=teletype-light");
// Addresses that can't be read. Each of these used to stop the server.
for (const bad of ["/%zz", "/%", "//"]) if (!stopped) await check(bad, 400);
if (!stopped) await check("/", 200);
server.kill();
console.log(errors ? `serve: ${errors} problem(s)` : "serve: every answer is right, and bad addresses don't stop it");
process.exit(errors ? 1 : 0);
